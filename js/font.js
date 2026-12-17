// Font CV: dibaca sendiri (cmap + hmtx) supaya lebar teks di pratinjau SVG
// sama persis dengan PDF. Font sudah disubset tanpa kerning & ligatur.
export const FONT = {
  lato: { nama: 'Lato', ket: 'Sans modern, netral' },
  carlito: { nama: 'Carlito', ket: 'Mirip Calibri, aman untuk ATS' },
  ptserif: { nama: 'PT Serif', ket: 'Serif klasik, formal' },
  fira: { nama: 'Fira Sans', ket: 'Sans tegas, mudah dibaca' },
  poppins: { nama: 'Poppins', ket: 'Geometris, kreatif' },
};
export const VARIAN = ['r', 'b', 'i'];

const cache = new Map(); // `${id}-${v}` → { buf, m: metrik }
const muat = new Map();

function bacaMetrik(buf) {
  const dv = new DataView(buf);
  const n = dv.getUint16(4);
  const tab = {};
  for (let i = 0; i < n; i++) {
    const o = 12 + i * 16;
    const tag = String.fromCharCode(dv.getUint8(o), dv.getUint8(o + 1), dv.getUint8(o + 2), dv.getUint8(o + 3));
    tab[tag] = dv.getUint32(o + 8);
  }
  const upm = dv.getUint16(tab.head + 18);
  const asc = dv.getInt16(tab.hhea + 4), desc = dv.getInt16(tab.hhea + 6), nhm = dv.getUint16(tab.hhea + 34);
  const adv = new Uint16Array(nhm);
  for (let i = 0; i < nhm; i++) adv[i] = dv.getUint16(tab.hmtx + i * 4);
  // cmap format 4 (Unicode BMP)
  const cm = tab.cmap, nt = dv.getUint16(cm + 2);
  let sub = -1;
  for (let i = 0; i < nt; i++) {
    const p = dv.getUint16(cm + 4 + i * 8), e = dv.getUint16(cm + 6 + i * 8), o = dv.getUint32(cm + 8 + i * 8);
    if (dv.getUint16(cm + o) === 4 && (p === 0 || (p === 3 && e === 1))) { sub = cm + o; if (p === 3) break; }
  }
  const lebar = new Map();
  const segX2 = dv.getUint16(sub + 6), ends = sub + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ro = deltas + segX2;
  for (let s = 0; s < segX2 / 2; s++) {
    const end = dv.getUint16(ends + s * 2), start = dv.getUint16(starts + s * 2), delta = dv.getInt16(deltas + s * 2), rOff = dv.getUint16(ro + s * 2);
    if (start === 0xffff) continue;
    for (let c = start; c <= end; c++) {
      let g;
      if (rOff === 0) g = (c + delta) & 0xffff;
      else { g = dv.getUint16(ro + s * 2 + rOff + (c - start) * 2); if (g) g = (g + delta) & 0xffff; }
      if (g) lebar.set(c, adv[Math.min(g, nhm - 1)]);
    }
  }
  return { upm, asc: asc / upm, desc: desc / upm, lebar, def: adv[0] };
}

// Muat 3 varian satu keluarga font (sekali saja), daftarkan ke browser untuk pratinjau
export function siapkanFont(id) {
  if (muat.has(id)) return muat.get(id);
  const janji = Promise.all(VARIAN.map(async (v) => {
    const r = await fetch(`font/${id}-${v}.ttf`);
    if (!r.ok) throw new Error('Font gagal dimuat');
    const buf = await r.arrayBuffer();
    cache.set(`${id}-${v}`, { buf, m: bacaMetrik(buf) });
    if (typeof FontFace !== 'undefined') {
      const ff = new FontFace(keluarga(id, v), buf.slice(0));
      await ff.load();
      document.fonts.add(ff);
    }
  }));
  muat.set(id, janji);
  janji.catch(() => muat.delete(id));
  return janji;
}
export const fontSiap = (id) => VARIAN.every((v) => cache.has(`${id}-${v}`));
export const keluarga = (id, v) => `cv-${id}-${v}`;
export const bytesFont = (id, v) => cache.get(`${id}-${v}`).buf;
export const metrik = (id, v) => cache.get(`${id}-${v}`).m;

// Ganti karakter yang tidak ada di font (emoji, aksara lain) supaya PDF & pratinjau sama
const GANTI = { '\u2028': ' ', '\t': ' ', '\u00ad': '' };
export function bersihkan(str, id) {
  const m = metrik(id, 'r');
  let out = '';
  for (const ch of String(str ?? '')) {
    const c = ch.codePointAt(0);
    if (m.lebar.has(c)) { out += ch; continue; }
    if (GANTI[ch] !== undefined) { out += GANTI[ch]; continue; }
    if (c < 32) continue;
    const dasar = ch.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    if (dasar && [...dasar].every((x) => m.lebar.has(x.codePointAt(0)))) out += dasar;
    else if (c >= 0x1f000 || (c >= 0x2600 && c <= 0x27bf) || (c >= 0xfe00 && c <= 0xfe0f) || c === 0x200d) continue; // emoji
    else out += '?';
  }
  return out;
}
export function lebarTeks(str, id, v, ukuran) {
  const m = metrik(id, v);
  let w = 0;
  for (const ch of str) w += m.lebar.get(ch.codePointAt(0)) ?? m.def;
  return (w / m.upm) * ukuran;
}
