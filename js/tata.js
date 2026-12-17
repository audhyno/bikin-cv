// Mesin tata letak CV. Hasilnya daftar halaman berisi elemen ber-koordinat
// (satuan point, 1/72 inci, titik 0 di kiri atas) yang digambar persis sama
// oleh pratinjau SVG dan ekspor PDF.
import { bersihkan, lebarTeks } from './font.js';
import { JUDUL, TINGKAT, LABEL, periode, tgl } from './teks.js';

export const KERTAS = { a4: [595.28, 841.89], letter: [612, 792] };
export const TEMPLATE = {
  klasik: { nama: 'ATS Klasik', ket: 'Satu kolom, serif, paling aman untuk ATS', ats: true, foto: false, font: 'ptserif' },
  modern: { nama: 'ATS Modern', ket: 'Satu kolom dengan aksen warna, tetap ramah ATS', ats: true, foto: false, font: 'lato' },
  profesional: { nama: 'Profesional', ket: 'Kepala berwarna, satu kolom, bisa pakai foto', ats: true, foto: true, font: 'carlito' },
  duakolom: { nama: 'Dua Kolom', ket: 'Ringkas, kontak & keahlian di samping', ats: false, foto: true, font: 'fira' },
  kreatif: { nama: 'Kreatif', ket: 'Panel samping berwarna dengan foto', ats: false, foto: true, font: 'poppins' },
};
const SAMPING = ['keahlian', 'bahasa', 'sertifikat'];

// ---------- Warna ----------
const keRgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const keHex = (r) => '#' + r.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const campur = (a, b, t) => { const x = keRgb(a), y = keRgb(b); return keHex(x.map((v, i) => v + (y[i] - v) * t)); };
const terang = (h) => { const [r, g, b] = keRgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const amanAksen = (h) => (/^#[0-9a-f]{6}$/i.test(h) ? h : '#2457c5');

// ---------- Tautan ----------
function tautan(jenis, v) {
  if (!v) return '';
  if (jenis === 'email') return /@/.test(v) ? 'mailto:' + v.trim() : '';
  if (jenis === 'telepon') return 'tel:' + v.replace(/[^\d+]/g, '');
  return /^https?:\/\//i.test(v) ? v.trim() : 'https://' + v.trim().replace(/^\/+/, '');
}

// ---------- Penyusun baris dalam satu kolom ----------
class Susun {
  constructor(k, w, warna = {}) {
    this.k = k; this.w = w; this.rows = []; this.celah = 0;
    this.c = { teks: k.teks, redup: k.redup, judul: k.aksen, garis: '#d0d7de', ...warna };
    this.gayaJudul = 'aksen';
  }
  lebar(str, v, s) { return lebarTeks(str, this.k.F, v, s); }
  jarak(g) { this.celah = Math.max(this.celah, g); }
  baris(h, items, tahan = 0) { this.rows.push({ h, items, tahan, gap: this.celah }); this.celah = 0; }
  lh(s) { return s * 1.36 * this.k.sp; }
  dasar(lh, s) { return lh / 2 + s * 0.35; }
  // Bungkus kata. lebar1 = lebar baris pertama (untuk label di depan)
  bungkus(str, v, s, lebar, lebar1 = lebar) {
    const out = [];
    const spasi = this.lebar(' ', v, s);
    for (const para of String(str).split('\n')) {
      const kata = para.split(/ +/).filter(Boolean);
      let line = '', lw = 0;
      const batas = () => (out.length ? lebar : lebar1);
      for (let kw of kata) {
        let ww = this.lebar(kw, v, s);
        if (line && lw + spasi + ww <= batas()) { line += ' ' + kw; lw += spasi + ww; continue; }
        if (line) { out.push(line); line = ''; lw = 0; }
        while (ww > batas() && kw.length > 1) {
          let i = 1;
          while (i < kw.length - 1 && this.lebar(kw.slice(0, i + 1), v, s) <= batas()) i++;
          out.push(kw.slice(0, i)); kw = kw.slice(i); ww = this.lebar(kw, v, s);
        }
        line = kw; lw = ww;
      }
      if (line) out.push(line);
    }
    return out;
  }
  teks(str, x, lh, s, v, c, extra = {}) { return { t: 'teks', x, y: this.dasar(lh, s), s, v, c, str, w: this.lebar(str, v, s), ...extra }; }

  paragraf(str, { v = 'r', s = this.k.b, c = this.c.teks, x = 0, w = this.w - x, tahan = 0, tengah = false } = {}) {
    str = this.k.B(str).trim();
    if (!str) return;
    const lh = this.lh(s);
    this.bungkus(str, v, s, w).forEach((l, i, arr) => {
      const lx = tengah ? x + (w - this.lebar(l, v, s)) / 2 : x;
      this.baris(lh, [this.teks(l, lx, lh, s, v, c)], i < arr.length - 1 ? Math.min(1, tahan) : tahan);
    });
  }
  // "Label: isi" dengan label tebal
  berlabel(label, isi, { s = this.k.b } = {}) {
    label = this.k.B(label).trim(); isi = this.k.B(isi).trim();
    if (!label) return this.paragraf(isi, { s });
    const lh = this.lh(s), pre = label + (isi ? ': ' : ''), lw = this.lebar(pre, 'b', s);
    const lines = isi ? this.bungkus(isi, 'r', s, this.w, this.w - lw) : [''];
    lines.forEach((l, i) => {
      const items = [];
      if (i === 0) items.push(this.teks(pre, 0, lh, s, 'b', this.c.teks));
      if (l) items.push(this.teks(l, i === 0 ? lw : 0, lh, s, 'r', this.c.teks));
      this.baris(lh, items);
    });
  }
  // Butir pencapaian: satu baris teks = satu butir
  poin(teks, { s = this.k.b, c = this.c.teks } = {}) {
    const butir = String(teks || '').split('\n').map((x) => this.k.B(x).replace(/^\s*[-•*·▪●–]\s*/, '').trim()).filter(Boolean);
    const lh = this.lh(s), ind = s * 1.1;
    butir.forEach((b, bi) => {
      if (bi) this.jarak(s * 0.12 * this.k.sp);
      this.bungkus(b, 'r', s, this.w - ind).forEach((l, i, arr) => {
        const items = [this.teks(l, ind, lh, s, 'r', c)];
        if (i === 0) items.unshift(this.teks('•', s * 0.15, lh, s, 'r', this.c.redup));
        this.baris(lh, items, i < arr.length - 1 ? 1 : 0);
      });
    });
  }
  // Judul kiri tebal + tanggal rata kanan
  kepala(kiri, kanan, { s = this.k.b * 1.04, v = 'b', c = this.c.teks } = {}) {
    kiri = this.k.B(kiri).trim(); kanan = this.k.B(kanan).trim();
    if (!kiri && !kanan) return;
    const lh = this.lh(s), sk = s * 0.92;
    const wk = kanan ? this.lebar(kanan, 'r', sk) : 0;
    const lines = kiri ? this.bungkus(kiri, v, s, this.w - (wk ? wk + 12 : 0)) : [''];
    lines.forEach((l, i) => {
      const items = [];
      if (l) items.push(this.teks(l, 0, lh, s, v, c));
      if (i === 0 && kanan) items.push({ ...this.teks(kanan, this.w - wk, lh, sk, 'r', this.c.redup), y: this.dasar(lh, s) });
      this.baris(lh, items, 1);
    });
  }
  // Potongan sejajar (kontak) yang pindah baris utuh
  segmen(list, { s = this.k.b * 0.93, c = this.c.redup, sep = '  |  ', tengah = false, v = 'r' } = {}) {
    list = list.map((x) => ({ ...x, str: this.k.B(x.str).trim() })).filter((x) => x.str);
    if (!list.length) return;
    const lh = this.lh(s), ws = this.lebar(sep, v, s);
    const lines = []; let cur = [], cw = 0;
    for (const sg of list) {
      sg.w = Math.min(this.lebar(sg.str, v, s), this.w);
      const tam = cur.length ? ws + sg.w : sg.w;
      if (cur.length && cw + tam > this.w) { lines.push([cur, cw]); cur = []; cw = 0; }
      cw += cur.length ? ws + sg.w : sg.w; cur.push(sg);
    }
    lines.push([cur, cw]);
    for (const [segs, lw] of lines) {
      let x = tengah ? (this.w - lw) / 2 : 0;
      const items = [];
      segs.forEach((sg, i) => {
        if (i) { items.push(this.teks(sep, x, lh, s, v, campur(c, '#ffffff', 0.35))); x += ws; }
        const str = sg.w < this.lebar(sg.str, v, s) ? this.bungkus(sg.str, v, s, this.w)[0] : sg.str;
        items.push(this.teks(str, x, lh, s, v, c, sg.link ? { link: sg.link } : {})); x += sg.w;
      });
      this.baris(lh, items);
    }
  }
  judul(teks) {
    const k = this.k, g = this.gayaJudul;
    if (this.rows.length) this.jarak(k.b * 1.25 * k.sp);
    const s = g === 'samping' ? k.b * 0.98 : k.b * 1.12;
    const lh = this.lh(s) + 2;
    const str = k.B(teks).toUpperCase();
    const items = [];
    if (g === 'garis') {
      items.push(this.teks(str, 0, lh, s, 'b', this.c.teks));
      items.push({ t: 'garis', x1: 0, y1: lh + 1, x2: this.w, y2: lh + 1, c: this.c.judul, tebal: 0.9 });
    } else if (g === 'pita') {
      items.push({ t: 'kotak', x: 0, y: lh * 0.18, w: 3.2, h: lh * 0.64, c: this.c.judul });
      items.push(this.teks(str, 10, lh, s, 'b', this.c.judul));
    } else {
      items.push(this.teks(str, 0, lh, s, 'b', this.c.judul));
      items.push({ t: 'garis', x1: 0, y1: lh + 1, x2: this.w, y2: lh + 1, c: this.c.garis, tebal: 0.7 });
    }
    this.baris(lh + 3, items, 1);
    this.jarak(k.b * 0.45);
  }
  tinggi() { return this.rows.reduce((t, r, i) => t + (i ? r.gap : 0) + r.h, 0); }
}

// ---------- Isi tiap seksi ----------
const terisi = (o, kunci) => kunci.some((x) => String(o[x] || '').trim());
function entriTerlihat(cv, id) {
  const list = cv[id];
  if (id === 'ringkasan') return cv.ringkasan.trim() ? [1] : [];
  const kunci = { pengalaman: ['posisi', 'perusahaan'], pendidikan: ['institusi', 'gelar'], keahlian: ['grup', 'isi'], proyek: ['nama', 'peran'], sertifikat: ['nama'], organisasi: ['peran', 'nama'], bahasa: ['nama'] }[id];
  return (list || []).filter((e) => !e.sembunyi && terisi(e, kunci));
}
const gabung = (...x) => x.map((s) => String(s || '').trim()).filter(Boolean).join(' · ');

function seksi(S, k, id, mode) {
  const cv = k.cv, bhs = k.bhs, b = k.b;
  const list = entriTerlihat(cv, id);
  if (cv.sembunyi[id] || !list.length) return;
  S.judul(cv.judul[id] || JUDUL[bhs][id]);
  const antar = () => S.jarak(b * 0.75 * k.sp);
  const sub = (teks) => S.paragraf(teks, { s: b * 0.97, v: k.gaya.sub, c: k.gaya.warnaSub(S), tahan: 1 });
  switch (id) {
    case 'ringkasan': S.paragraf(cv.ringkasan); break;
    case 'pengalaman': list.forEach((e, i) => { if (i) antar(); S.kepala(e.posisi || e.perusahaan, periode(e.mulai, e.selesai, e.sekarang, bhs)); if (e.posisi) sub(gabung(e.perusahaan, e.lokasi)); else sub(e.lokasi); S.jarak(b * 0.2); S.poin(e.poin); }); break;
    case 'organisasi': list.forEach((e, i) => { if (i) antar(); S.kepala(e.peran || e.nama, periode(e.mulai, e.selesai, e.sekarang, bhs)); if (e.peran) sub(gabung(e.nama, e.lokasi)); S.jarak(b * 0.2); S.poin(e.poin); }); break;
    case 'proyek': list.forEach((e, i) => { if (i) antar(); S.kepala(e.nama, periode(e.mulai, e.selesai, e.sekarang, bhs)); sub(gabung(e.peran, e.tautan)); S.jarak(b * 0.2); S.poin(e.poin); }); break;
    case 'pendidikan': list.forEach((e, i) => { if (i) antar(); S.kepala(e.institusi || e.gelar, periode(e.mulai, e.selesai, e.sekarang, bhs)); sub(gabung(e.institusi ? e.gelar : '', e.nilai ? `${LABEL[bhs].ipk} ${e.nilai}` : '', e.lokasi)); S.jarak(b * 0.2); S.poin(e.poin); }); break;
    case 'keahlian':
      if (mode === 'samping') list.forEach((e, i) => { if (i) S.jarak(b * 0.5); if (e.grup.trim()) S.paragraf(e.grup, { v: 'b', s: b * 0.95, tahan: 1 }); S.paragraf(e.isi, { s: b * 0.93 }); });
      else list.forEach((e, i) => { if (i) S.jarak(b * 0.25); S.berlabel(e.grup, e.isi); });
      break;
    case 'bahasa':
      if (mode === 'samping') list.forEach((e) => { const s = b * 0.95, lh = S.lh(s), lv = S.k.B(TINGKAT[bhs][e.tingkat] || ''), nm = S.k.B(e.nama); S.baris(lh, [S.teks(nm, 0, lh, s, 'b', S.c.teks), S.teks(lv, S.w - S.lebar(lv, 'r', s * 0.92), lh, s * 0.92, 'r', S.c.redup)]); });
      else S.segmen(list.map((e) => ({ str: `${e.nama}${TINGKAT[bhs][e.tingkat] ? ` (${TINGKAT[bhs][e.tingkat]})` : ''}` })), { s: b, c: S.c.teks });
      break;
    case 'sertifikat':
      list.forEach((e, i) => {
        if (i) S.jarak(b * (mode === 'samping' ? 0.5 : 0.4));
        const ket = gabung(e.penerbit, e.kredensial ? `${LABEL[bhs].kredensial}: ${e.kredensial}` : '');
        if (mode === 'samping') { S.paragraf(e.nama, { v: 'b', s: b * 0.95, tahan: 1 }); S.paragraf(gabung(e.penerbit, tgl(e.tanggal, bhs)), { s: b * 0.9, c: S.c.redup }); }
        else { S.kepala(e.nama, tgl(e.tanggal, bhs), { s: b, v: 'b' }); if (ket) S.paragraf(ket, { s: b * 0.95, c: S.c.redup }); }
      });
      break;
  }
}

function kontak(k) {
  const p = k.cv.pribadi;
  return [['email', p.email], ['telepon', p.telepon], ['lokasi', p.lokasi], ['linkedin', p.linkedin], ['situs', p.situs]]
    .filter(([, v]) => String(v || '').trim()).map(([j, v]) => ({ j, str: v.trim(), link: j === 'lokasi' ? '' : tautan(j, v) }));
}
function kontakSamping(S, k) {
  const list = kontak(k);
  if (!list.length) return;
  S.judul(k.cv.judul.kontak || JUDUL[k.bhs].kontak);
  list.forEach((x, i) => {
    if (i) S.jarak(k.b * 0.35);
    S.paragraf(LABEL[k.bhs][x.j].toUpperCase(), { v: 'b', s: k.b * 0.74, c: S.c.redup, tahan: 1 });
    const s = k.b * 0.92, lh = S.lh(s);
    S.bungkus(k.B(x.str), 'r', s, S.w).forEach((l) => S.baris(lh, [S.teks(l, 0, lh, s, 'r', S.c.teks, x.link ? { link: x.link } : {})]));
  });
}

// ---------- Penempatan baris ke halaman ----------
function tempatkan(hal, x0, rows, area) {
  let pi = 0, y = area(0).atas, awal = true;
  const pastikan = (i) => { while (hal.length <= i) hal.push({ item: [], dekor: [] }); };
  pastikan(0);
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    let gap = awal ? 0 : r.gap;
    // tinggi kelompok yang harus tetap bersama (judul + entri pertama, dst.)
    let hg = gap + r.h, j = i, perlu = r.tahan, n = 0;
    while (perlu > 0 && j + 1 < rows.length && n < 6) { j++; n++; hg += rows[j].gap + rows[j].h; perlu = Math.max(perlu - 1, rows[j].tahan); }
    const ar = area(pi);
    if (!awal && y + hg > ar.bawah && hg < (ar.bawah - area(pi + 1).atas) * 0.6) { pi++; pastikan(pi); y = area(pi).atas; awal = true; gap = 0; }
    else if (!awal && y + gap + r.h > ar.bawah) { pi++; pastikan(pi); y = area(pi).atas; awal = true; gap = 0; }
    y += gap;
    for (const it of r.items) hal[pi].item.push(geser(it, x0, y));
    y += r.h; awal = false;
  }
  return { halaman: pi, y };
}
function geser(it, dx, dy) {
  if (it.t === 'garis') return { ...it, x1: it.x1 + dx, x2: it.x2 + dx, y1: it.y1 + dy, y2: it.y2 + dy };
  return { ...it, x: it.x + dx, y: it.y + dy };
}

function konteks(cv) {
  const d = cv.desain;
  const F = d.font, b = Number(d.ukuran) || 10, sp = Number(d.spasi) || 1, bhs = d.bahasa === 'en' ? 'en' : 'id';
  return { cv, d, F, b, sp, bhs, B: (s) => bersihkan(s, F), aksen: amanAksen(d.aksen), teks: '#1f2328', redup: '#57606a', gaya: { sub: 'i', warnaSub: (S) => S.c.redup } };
}
const urut = (cv, daftar) => cv.urutan.filter((id) => daftar.includes(id));

// ---------- Template ----------
function kepalaSatuKolom(S, k, { tengah }) {
  const p = k.cv.pribadi;
  S.paragraf(p.nama || ' ', { v: 'b', s: k.b * (tengah ? 2.2 : 2.4), c: tengah ? S.c.teks : k.aksen, tengah });
  if (p.headline.trim()) { S.jarak(k.b * 0.1); S.paragraf(p.headline, { s: k.b * 1.15, c: tengah ? S.c.redup : S.c.teks, tengah }); }
  S.jarak(k.b * 0.35);
  S.segmen(kontak(k), { tengah });
}

function satuKolom(k, W, H, varian) {
  const mx = varian === 'klasik' ? 50 : 46, my = 42;
  const S = new Susun(k, W - mx * 2);
  S.gayaJudul = varian === 'klasik' ? 'garis' : 'aksen';
  if (varian === 'klasik') S.c.judul = k.teks;
  if (varian === 'modern') k.gaya = { sub: 'r', warnaSub: () => k.aksen };
  kepalaSatuKolom(S, k, { tengah: varian === 'klasik' });
  if (varian === 'modern') { S.jarak(k.b * 0.5); S.baris(2, [{ t: 'garis', x1: 0, y1: 0.8, x2: S.w, y2: 0.8, c: k.aksen, tebal: 1.6 }]); S.jarak(k.b * 0.2); }
  for (const id of k.cv.urutan) seksi(S, k, id, 'utama');
  const hal = [];
  tempatkan(hal, mx, S.rows, () => ({ atas: my, bawah: H - my }));
  return hal;
}

function profesional(k, W, H) {
  const mx = 46, my = 40, p = k.cv.pribadi;
  const pakaiFoto = k.d.foto && p.foto;
  const fd = 74, pad = 26;
  const Kp = new Susun(k, W - mx * 2 - (pakaiFoto ? fd + 20 : 0), { teks: '#ffffff' });
  const latar = k.aksen, tk = terang(latar) > 0.45 ? '#1f2328' : '#ffffff';
  const redupKepala = campur(tk, latar, 0.22);
  Kp.paragraf(p.nama || ' ', { v: 'b', s: k.b * 2.4, c: tk });
  if (p.headline.trim()) Kp.paragraf(p.headline, { s: k.b * 1.15, c: redupKepala });
  Kp.jarak(k.b * 0.45);
  Kp.segmen(kontak(k), { c: tk, s: k.b * 0.92 });
  const tKepala = Math.max(Kp.tinggi(), pakaiFoto ? fd : 0);
  const tinggiPita = tKepala + pad * 2;
  const S = new Susun(k, W - mx * 2);
  S.gayaJudul = 'pita';
  k.gaya = { sub: 'r', warnaSub: () => k.aksen };
  for (const id of k.cv.urutan) seksi(S, k, id, 'utama');
  const hal = [];
  tempatkan(hal, mx, S.rows, (pi) => ({ atas: pi === 0 ? tinggiPita + 22 : my, bawah: H - my }));
  const h0 = hal[0];
  h0.dekor.push({ t: 'kotak', x: 0, y: 0, w: W, h: tinggiPita, c: latar });
  const off = pad + (tKepala - Kp.tinggi()) / 2;
  tempatkan([h0], mx, Kp.rows, () => ({ atas: off, bawah: 1e9 }));
  if (pakaiFoto) h0.item.push({ t: 'foto', x: W - mx - fd, y: pad + (tKepala - fd) / 2, d: fd, src: p.foto, cincin: tk });
  return hal;
}

function duaKolom(k, W, H) {
  const mx = 40, my = 40, p = k.cv.pribadi, cv = k.cv;
  const pakaiFoto = k.d.foto && p.foto, fd = 66;
  const Kp = new Susun(k, W - mx * 2 - (pakaiFoto ? fd + 16 : 0));
  Kp.paragraf(p.nama || ' ', { v: 'b', s: k.b * 2.3, c: k.teks });
  if (p.headline.trim()) Kp.paragraf(p.headline, { s: k.b * 1.15, c: k.aksen, v: 'b' });
  const tKep = Math.max(Kp.tinggi(), pakaiFoto ? fd : 0);
  const hal = [{ item: [], dekor: [] }];
  const xk = mx + (pakaiFoto ? fd + 16 : 0);
  tempatkan(hal, xk, Kp.rows, () => ({ atas: my + (tKep - Kp.tinggi()) / 2, bawah: 1e9 }));
  if (pakaiFoto) hal[0].item.push({ t: 'foto', x: mx, y: my, d: fd, src: p.foto, cincin: k.aksen });
  const garisY = my + tKep + 14;
  hal[0].dekor.push({ t: 'garis', x1: mx, y1: garisY, x2: W - mx, y2: garisY, c: k.aksen, tebal: 1.4 });
  const ws = (W - mx * 2) * 0.3, celah = 22, xm = mx + ws + celah, wm = W - mx - xm;
  const kiri = new Susun(k, ws); kiri.gayaJudul = 'aksen'; kiri.c.judul = k.aksen;
  const kanan = new Susun(k, wm); kanan.gayaJudul = 'aksen';
  k.gaya = { sub: 'r', warnaSub: () => k.aksen };
  kontakSamping(kiri, k);
  for (const id of urut(cv, SAMPING)) seksi(kiri, k, id, 'samping');
  for (const id of urut(cv, cv.urutan.filter((x) => !SAMPING.includes(x)))) seksi(kanan, k, id, 'utama');
  const area = (pi) => ({ atas: pi === 0 ? garisY + 18 : my, bawah: H - my });
  const a = tempatkan(hal, mx, kiri.rows, area);
  const b = tempatkan(hal, xm, kanan.rows, area);
  const n = Math.max(a.halaman, b.halaman) + 1;
  for (let i = 0; i < n; i++) {
    if (!hal[i]) hal[i] = { item: [], dekor: [] };
    hal[i].dekor.push({ t: 'garis', x1: mx + ws + celah / 2, y1: area(i).atas, x2: mx + ws + celah / 2, y2: H - my, c: '#d8dee4', tebal: 0.7 });
  }
  return hal;
}

function kreatif(k, W, H) {
  const my = 40, p = k.cv.pribadi, cv = k.cv;
  const ws = W * 0.33, pad = 24;
  const latar = campur(k.aksen, '#000000', 0.12);
  const gelap = terang(latar) <= 0.45;
  const tk = gelap ? '#ffffff' : '#1f2328';
  const kiri = new Susun(k, ws - pad * 2, { teks: tk, redup: campur(tk, latar, 0.28), judul: tk, garis: campur(tk, latar, 0.6) });
  kiri.gayaJudul = 'aksen';
  const pakaiFoto = k.d.foto && p.foto, fd = Math.min(116, ws - pad * 2);
  if (pakaiFoto) { kiri.baris(fd, [{ t: 'foto', x: (kiri.w - fd) / 2, y: 0, d: fd, src: p.foto, cincin: tk }]); kiri.jarak(k.b * 1.2); }
  kontakSamping(kiri, k);
  for (const id of urut(cv, SAMPING)) seksi(kiri, k, id, 'samping');
  const xm = ws + 28, wm = W - xm - 36;
  const kanan = new Susun(k, wm);
  kanan.gayaJudul = 'aksen';
  k.gaya = { sub: 'r', warnaSub: () => k.aksen };
  kanan.paragraf(p.nama || ' ', { v: 'b', s: k.b * 2.5, c: k.teks });
  if (p.headline.trim()) kanan.paragraf(p.headline, { s: k.b * 1.2, c: k.aksen, v: 'b' });
  kanan.jarak(k.b * 0.4);
  for (const id of urut(cv, cv.urutan.filter((x) => !SAMPING.includes(x)))) seksi(kanan, k, id, 'utama');
  const hal = [];
  const a = tempatkan(hal, pad, kiri.rows, () => ({ atas: my, bawah: H - my }));
  const b = tempatkan(hal, xm, kanan.rows, (pi) => ({ atas: pi === 0 ? my + 4 : my, bawah: H - my }));
  const n = Math.max(a.halaman, b.halaman) + 1;
  for (let i = 0; i < n; i++) { if (!hal[i]) hal[i] = { item: [], dekor: [] }; hal[i].dekor.push({ t: 'kotak', x: 0, y: 0, w: ws, h: H, c: latar }); }
  return hal;
}

export function tata(cv) {
  const k = konteks(cv);
  const [W, H] = KERTAS[k.d.kertas] || KERTAS.a4;
  const t = TEMPLATE[k.d.template] ? k.d.template : 'modern';
  const hal = t === 'profesional' ? profesional(k, W, H) : t === 'duakolom' ? duaKolom(k, W, H) : t === 'kreatif' ? kreatif(k, W, H) : satuKolom(k, W, H, t);
  return { W, H, font: k.F, bahasa: k.bhs, halaman: hal.map((h) => ({ item: [...h.dekor, ...h.item] })) };
}
