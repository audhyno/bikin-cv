// Editor Bikin CV: isi, desain, periksa, dan pratinjau langsung.
import { $, $$, esc, ikon, toast, modal, konfirmasi, unduhFile } from './util.js';
import { muat, data, aktif, simpan, ENTRI_BARU, AKSEN, cvKosong, contoh, tambahCV, pilihCV, hapusCV, duplikat, imporCV, eksporCV } from './data.js';
import { SEKSI, JUDUL, TINGKAT, BULAN, periode } from './teks.js';
import { FONT, siapkanFont, fontSiap } from './font.js';
import { tata, TEMPLATE } from './tata.js';
import { halamanSVG } from './svg.js';
import { periksa, skor } from './periksa.js';
import { TIPS, KATA_KERJA } from './tips.js';

const UI = { tab: 'isi', buka: new Set(['pribadi']), bukaEntri: new Set(), hasil: null, zoom: 0, layar: window.matchMedia('(max-width: 999px)') };
const cv = () => aktif();

// ---------- Definisi form ----------
const DEF = {
  pengalaman: { ikon: 'tas', judul: (e) => e.posisi || 'Posisi baru', sub: (e) => [e.perusahaan, periode(e.mulai, e.selesai, e.sekarang, 'id')], bidang: [['posisi', 'Posisi / jabatan', 'teks', 'mis. Staf Akuntansi'], ['perusahaan', 'Perusahaan', 'teks', 'mis. PT Maju Bersama'], ['lokasi', 'Lokasi', 'teks', 'mis. Jakarta / Remote'], ['_', '', 'kosong'], ['mulai', 'Mulai', 'bulan'], ['selesai', 'Selesai', 'bulan'], ['sekarang', 'Masih bekerja di sini', 'cek'], ['poin', 'Butir pencapaian (satu baris = satu butir)', 'poin']] },
  pendidikan: { ikon: 'topi', judul: (e) => e.institusi || 'Pendidikan baru', sub: (e) => [e.gelar, periode(e.mulai, e.selesai, e.sekarang, 'id')], bidang: [['institusi', 'Sekolah / kampus', 'teks', 'mis. Universitas Indonesia'], ['gelar', 'Jurusan / gelar', 'teks', 'mis. S1 Akuntansi'], ['lokasi', 'Lokasi', 'teks', 'mis. Depok'], ['nilai', 'IPK / nilai (opsional)', 'teks', 'mis. 3,65 / 4,00'], ['mulai', 'Mulai', 'bulan'], ['selesai', 'Lulus', 'bulan'], ['sekarang', 'Masih berjalan', 'cek'], ['poin', 'Prestasi / skripsi (opsional)', 'poin']] },
  keahlian: { ikon: 'bintang', judul: (e) => e.grup || (e.isi ? e.isi.split(',')[0] : 'Kelompok keahlian'), sub: (e) => [e.isi ? `${e.isi.split(',').filter((x) => x.trim()).length} keahlian` : ''], bidang: [['grup', 'Nama kelompok (opsional)', 'teks', 'mis. Perangkat lunak'], ['isi', 'Keahlian, pisahkan dengan koma', 'area', 'mis. Microsoft Excel, SAP, Akuntansi biaya, Perpajakan']] },
  proyek: { ikon: 'kode', judul: (e) => e.nama || 'Proyek baru', sub: (e) => [e.peran, periode(e.mulai, e.selesai, e.sekarang, 'id')], bidang: [['nama', 'Nama proyek', 'teks', 'mis. Aplikasi kasir UMKM'], ['peran', 'Peran / teknologi', 'teks', 'mis. Frontend · React'], ['tautan', 'Tautan (opsional)', 'teks', 'mis. github.com/nama/proyek'], ['_', '', 'kosong'], ['mulai', 'Mulai', 'bulan'], ['selesai', 'Selesai', 'bulan'], ['sekarang', 'Masih berjalan', 'cek'], ['poin', 'Butir hasil', 'poin']] },
  sertifikat: { ikon: 'lencana', judul: (e) => e.nama || 'Sertifikat baru', sub: (e) => [e.penerbit], bidang: [['nama', 'Nama sertifikat / pelatihan', 'teks', 'mis. TOEFL ITP 550'], ['penerbit', 'Penerbit', 'teks', 'mis. ETS / BNSP / Google'], ['tanggal', 'Tanggal terbit', 'bulan'], ['kredensial', 'ID kredensial (opsional)', 'teks', '']] },
  organisasi: { ikon: 'orangBanyak', judul: (e) => e.peran || e.nama || 'Organisasi baru', sub: (e) => [e.nama, periode(e.mulai, e.selesai, e.sekarang, 'id')], bidang: [['peran', 'Peran', 'teks', 'mis. Ketua Divisi Acara'], ['nama', 'Organisasi / kegiatan', 'teks', 'mis. BEM Fakultas Ekonomi'], ['lokasi', 'Lokasi', 'teks', ''], ['_', '', 'kosong'], ['mulai', 'Mulai', 'bulan'], ['selesai', 'Selesai', 'bulan'], ['sekarang', 'Masih aktif', 'cek'], ['poin', 'Butir dampak', 'poin']] },
  bahasa: { ikon: 'bola', judul: (e) => e.nama || 'Bahasa baru', sub: (e) => [TINGKAT.id[e.tingkat]], bidang: [['nama', 'Bahasa', 'teks', 'mis. Inggris (TOEIC 820)'], ['tingkat', 'Tingkat', 'tingkat']] },
};
const IKON_SEKSI = { pribadi: 'orang', ringkasan: 'catatanTeks', ...Object.fromEntries(Object.entries(DEF).map(([k, v]) => [k, v.ikon])) };
const NAMA_SEKSI = { pribadi: 'Data diri', ...JUDUL.id };
const tahunIni = new Date().getFullYear();

function pilihBulan(f, nilai, mati) {
  const [y, m] = String(nilai || '').split('-');
  return `<div class="bt" data-bt="${f}"><select data-bagian="b" aria-label="Bulan" ${mati ? 'disabled' : ''}><option value="">Bulan</option>${BULAN.id.map((b, i) => `<option value="${String(i + 1).padStart(2, '0')}" ${m === String(i + 1).padStart(2, '0') ? 'selected' : ''}>${b}</option>`).join('')}</select>
    <select data-bagian="t" aria-label="Tahun" ${mati ? 'disabled' : ''}><option value="">Tahun</option>${Array.from({ length: 70 }, (_, i) => tahunIni + 6 - i).map((t) => `<option ${String(t) === y ? 'selected' : ''}>${t}</option>`).join('')}</select></div>`;
}
function bidangHTML(e, [f, label, jenis, ph]) {
  if (jenis === 'kosong') return '<div class="bidang lepas"></div>';
  if (jenis === 'teks') return `<label class="bidang"><span>${esc(label)}</span><input type="text" data-f="${f}" value="${esc(e[f])}" placeholder="${esc(ph || '')}" autocomplete="off"></label>`;
  if (jenis === 'area') return `<label class="bidang penuh"><span>${esc(label)}</span><textarea data-f="${f}" rows="3" placeholder="${esc(ph || '')}">${esc(e[f])}</textarea></label>`;
  if (jenis === 'bulan') return `<div class="bidang"><span>${esc(label)}</span>${pilihBulan(f, e[f], f === 'selesai' && e.sekarang)}</div>`;
  if (jenis === 'cek') return `<label class="cek penuh"><input type="checkbox" data-f="${f}" ${e[f] ? 'checked' : ''}><span>${esc(label)}</span></label>`;
  if (jenis === 'tingkat') return `<label class="bidang"><span>${esc(label)}</span><select data-f="${f}">${Object.entries(TINGKAT.id).map(([k, v]) => `<option value="${k}" ${e[f] === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>`;
  if (jenis === 'poin') {
    const n = String(e[f] || '').split('\n').filter((x) => x.trim()).length;
    return `<div class="bidang penuh"><span class="lbl-baris">${esc(label)}<small data-hitung>${n} butir</small></span><textarea data-f="${f}" rows="5" class="area-poin" placeholder="Meningkatkan … sebesar …%&#10;Mengelola … untuk …&#10;Menyusun … sehingga …">${esc(e[f])}</textarea>
      <div class="alat-poin"><button type="button" class="btn kecil" data-aksi="contoh">${ikon('lampu')}Contoh kalimat</button><span class="kecil redup">Rumus: kata kerja + apa + hasil terukur</span></div></div>`;
  }
  return '';
}
function entriHTML(s, e, i, n) {
  const d = DEF[s], buka = UI.bukaEntri.has(e.id);
  const sub = d.sub(e).filter(Boolean).join(' · ');
  return `<div class="entri ${buka ? 'buka' : ''} ${e.sembunyi ? 'tersembunyi' : ''}" data-id="${esc(e.id)}">
    <div class="entri-kepala">
      <button type="button" class="entri-buka" data-aksi="entri" aria-expanded="${buka}"><span class="tengah"><b class="entri-judul">${esc(d.judul(e))}</b><small class="entri-sub">${esc(sub)}</small></span>${ikon('bawah', 'panah')}</button>
      <div class="entri-alat">
        <button type="button" class="btn ikon polos" data-aksi="naik" aria-label="Naikkan" ${i === 0 ? 'disabled' : ''}>${ikon('atas')}</button>
        <button type="button" class="btn ikon polos" data-aksi="turun" aria-label="Turunkan" ${i === n - 1 ? 'disabled' : ''}>${ikon('bawah')}</button>
        <button type="button" class="btn ikon polos" data-aksi="menu-entri" aria-label="Menu lainnya">${ikon('menu')}</button>
      </div>
    </div>
    ${buka ? `<div class="entri-isi grid-bidang">${d.bidang.map((b) => bidangHTML(e, b)).join('')}</div>` : ''}
  </div>`;
}
function tipsHTML(s) {
  const t = TIPS[s];
  if (!t) return '';
  return `<details class="tips"><summary>${ikon('lampu')}Tips${t.contoh ? ' & contoh' : ''}</summary><ul>${t.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${s === 'ringkasan' ? `<button type="button" class="btn kecil" data-aksi="contoh">${ikon('lampu')}Lihat contoh ringkasan</button>` : ''}</details>`;
}
function seksiHTML(s) {
  const c = cv(), buka = UI.buka.has(s);
  let isi = '', jumlah = '';
  if (s === 'pribadi') {
    const p = c.pribadi;
    isi = `<div class="grid-bidang">
      ${[['nama', 'Nama lengkap', 'mis. Rina Pratiwi'], ['headline', 'Headline / posisi tujuan', 'mis. Staf Akuntansi'], ['email', 'Email', 'nama@email.com', 'email'], ['telepon', 'Telepon / WhatsApp', '+62 812-…', 'tel'], ['lokasi', 'Kota, provinsi', 'mis. Surabaya, Jawa Timur'], ['linkedin', 'LinkedIn (opsional)', 'linkedin.com/in/nama'], ['situs', 'Situs / portofolio (opsional)', 'mis. nama.dev']]
    .map(([f, l, ph, ty]) => `<label class="bidang"><span>${l}</span><input type="${ty === 'email' ? 'email' : ty === 'tel' ? 'tel' : 'text'}" data-f="${f}" value="${esc(p[f])}" placeholder="${esc(ph)}" autocomplete="${f === 'nama' ? 'name' : f === 'email' ? 'email' : f === 'telepon' ? 'tel' : 'off'}"></label>`).join('')}
      <div class="bidang"><span>Foto (opsional)</span><div class="foto-baris">${p.foto ? `<img src="${esc(p.foto)}" alt="Foto" class="foto-kecil">` : `<span class="foto-kosong">${ikon('foto')}</span>`}
        <label class="btn kecil">${ikon('unggah')}${p.foto ? 'Ganti' : 'Pilih foto'}<input type="file" accept="image/*" data-aksi="foto" hidden></label>${p.foto ? `<button type="button" class="btn kecil polos" data-aksi="hapus-foto">${ikon('hapus')}</button>` : ''}</div></div>
    </div>`;
  } else if (s === 'ringkasan') {
    const nk = c.ringkasan.trim().split(/\s+/).filter(Boolean).length;
    isi = `<label class="bidang penuh"><span class="lbl-baris">Ringkasan profil<small data-hitung>${nk} kata</small></span><textarea data-f="ringkasan" rows="5" placeholder="2–4 kalimat tentang siapa kamu, pengalaman, keahlian utama, dan posisi yang dicari.">${esc(c.ringkasan)}</textarea></label>`;
    jumlah = nk ? `${nk} kata` : '';
  } else {
    const list = c[s];
    jumlah = list.length ? String(list.length) : '';
    isi = `<div class="daftar-entri">${list.map((e, i) => entriHTML(s, e, i, list.length)).join('')}</div>
      <button type="button" class="btn tambah lebar" data-aksi="tambah">${ikon('tambah')}Tambah ${esc(NAMA_SEKSI[s].toLowerCase())}</button>`;
  }
  return `<section class="seksi ${buka ? 'buka' : ''} ${c.sembunyi[s] ? 'disembunyikan' : ''}" data-s="${s}">
    <button type="button" class="seksi-kepala" data-aksi="seksi" aria-expanded="${buka}"><span class="seksi-ikon">${ikon(IKON_SEKSI[s])}</span><b>${esc(s === 'pribadi' ? 'Data diri' : c.judul[s] || JUDUL.id[s])}</b>${c.sembunyi[s] ? '<span class="lencana">disembunyikan</span>' : jumlah ? `<span class="lencana">${esc(jumlah)}</span>` : ''}${ikon('bawah', 'panah')}</button>
    ${buka ? `<div class="seksi-isi">${tipsHTML(s)}${isi}</div>` : ''}
  </section>`;
}

// ---------- Panel: Isi ----------
function panelIsi(el) {
  el.innerHTML = `<div class="isi-form">${['pribadi', ...cv().urutan].map(seksiHTML).join('')}
    <p class="kecil redup catatan">${ikon('perisai')}Semua isian tersimpan otomatis di perangkat ini saja.</p>
    <p class="kecil redup pembuat">Dibuat oleh <a href="https://audhyno.vercel.app" target="_blank" rel="noopener">Dude Audhyno Danarto</a></p></div>`;
}
function gambarSeksi(s) {
  const lama = $(`#edit .seksi[data-s="${s}"]`);
  if (!lama) return;
  const t = document.createElement('div'); t.innerHTML = seksiHTML(s);
  lama.replaceWith(t.firstElementChild);
}

// ---------- Panel: Desain ----------
function panelDesain(el) {
  const c = cv(), d = c.desain;
  el.innerHTML = `<div class="desain">
    <section class="kartu"><h2>Template</h2><div class="grid-template">${Object.entries(TEMPLATE).map(([id, t]) => `<button type="button" class="kartu-template" data-template="${id}" aria-pressed="${d.template === id}"><span class="miniatur" data-mini="${id}"></span><b>${t.nama}</b><small>${t.ket}</small>${t.ats ? '<span class="lencana ats">ATS</span>' : ''}</button>`).join('')}</div></section>
    <section class="kartu"><h2>Warna aksen</h2><div class="pilihan-warna">${AKSEN.map((w) => `<button type="button" style="--w:${w}" data-aksen="${w}" aria-pressed="${d.aksen === w}" aria-label="Warna ${w}"></button>`).join('')}<label class="warna-bebas" title="Warna lain"><input type="color" data-aksen-bebas value="${esc(d.aksen)}" aria-label="Pilih warna lain"><span>${ikon('palet')}</span></label></div></section>
    <section class="kartu"><h2>Huruf</h2><div class="daftar-font">${Object.entries(FONT).map(([id, f]) => `<button type="button" class="pilih-font" data-font="${id}" aria-pressed="${d.font === id}"><b>${f.nama}</b><small>${f.ket}</small></button>`).join('')}</div>
      <div class="geser"><label for="gUkuran">Ukuran huruf <b data-nilai="ukuran">${Number(d.ukuran).toFixed(1)} pt</b></label><input type="range" id="gUkuran" min="8.5" max="12" step="0.25" value="${d.ukuran}" data-desain="ukuran"></div>
      <div class="geser"><label for="gSpasi">Jarak baris <b data-nilai="spasi">${Math.round(d.spasi * 100)}%</b></label><input type="range" id="gSpasi" min="0.85" max="1.3" step="0.05" value="${d.spasi}" data-desain="spasi"></div>
      <button type="button" class="btn lebar" data-aksi="pas">${ikon('urut')}Pas 1 halaman</button></section>
    <section class="kartu"><h2>Halaman & bahasa</h2>
      <div class="baris-atur"><span>Kertas</span><div class="segmen kecil" data-pilih="kertas">${[['a4', 'A4'], ['letter', 'Letter']].map(([v, n]) => `<button type="button" data-v="${v}" aria-selected="${d.kertas === v}">${n}</button>`).join('')}</div></div>
      <div class="baris-atur"><span>Judul bagian</span><div class="segmen kecil" data-pilih="bahasa">${[['id', 'Indonesia'], ['en', 'English']].map(([v, n]) => `<button type="button" data-v="${v}" aria-selected="${d.bahasa === v}">${n}</button>`).join('')}</div></div>
      <label class="baris-atur"><span>Tampilkan foto ${TEMPLATE[d.template].foto ? '' : '<small class="redup">(template ini tanpa foto)</small>'}</span><span class="saklar"><input type="checkbox" data-desain-cek="foto" ${d.foto ? 'checked' : ''} ${TEMPLATE[d.template].foto ? '' : 'disabled'}><span></span></span></label>
      ${d.bahasa === 'en' ? `<p class="kecil redup">${ikon('info')}Bahasa hanya mengubah judul bagian, bulan, dan tingkat bahasa. Isi CV tetap seperti yang kamu tulis.</p>` : ''}</section>
    <section class="kartu"><h2>Susunan bagian</h2><p class="kecil redup">Urutkan, ganti nama judul, atau sembunyikan bagian.</p><div class="daftar-urut">${c.urutan.map((s, i) => `<div class="urut-baris ${c.sembunyi[s] ? 'mati' : ''}" data-s="${s}"><span class="seksi-ikon">${ikon(IKON_SEKSI[s])}</span><input type="text" data-judul="${s}" value="${esc(c.judul[s] || '')}" placeholder="${esc(JUDUL[d.bahasa][s])}" aria-label="Judul bagian ${esc(JUDUL.id[s])}"><button type="button" class="btn ikon polos" data-urut="-1" ${i === 0 ? 'disabled' : ''} aria-label="Naikkan">${ikon('atas')}</button><button type="button" class="btn ikon polos" data-urut="1" ${i === c.urutan.length - 1 ? 'disabled' : ''} aria-label="Turunkan">${ikon('bawah')}</button><button type="button" class="btn ikon polos" data-tampil aria-label="${c.sembunyi[s] ? 'Tampilkan' : 'Sembunyikan'}" title="${c.sembunyi[s] ? 'Tampilkan' : 'Sembunyikan'}">${ikon(c.sembunyi[s] ? 'mataTutup' : 'mata')}</button></div>`).join('')}</div></section>
  </div>`;
  gambarMiniatur();
}
let tMini;
function gambarMiniatur() {
  clearTimeout(tMini);
  tMini = setTimeout(() => {
    const c = cv();
    if (!fontSiap(c.desain.font)) { siapkanFont(c.desain.font).then(gambarMiniatur).catch(() => {}); return; }
    $$('[data-mini]').forEach((el) => {
      const salin = { ...c, desain: { ...c.desain, template: el.dataset.mini } };
      el.innerHTML = halamanSVG(tata(salin), 0, { id: 'm' + el.dataset.mini });
    });
  }, 60);
}

// ---------- Panel: Periksa ----------
function panelPeriksa(el) {
  if (!UI.hasil && fontSiap(cv().desain.font)) UI.hasil = tata(cv());
  const daftar = periksa(cv(), UI.hasil), nilai = skor(daftar);
  const urutan = { perlu: 0, saran: 1, ok: 2 };
  const ik = { ok: 'centang', saran: 'info', perlu: 'peringatan' };
  const label = { ok: 'Beres', saran: 'Saran', perlu: 'Perlu diisi' };
  const kel = nilai >= 85 ? 'bagus' : nilai >= 60 ? 'cukup' : 'kurang';
  const r = 34, kl = 2 * Math.PI * r;
  el.innerHTML = `<div class="periksa">
    <section class="kartu skor ${kel}"><svg viewBox="0 0 80 80" class="cincin" aria-hidden="true"><circle cx="40" cy="40" r="${r}" class="jalur"/><circle cx="40" cy="40" r="${r}" class="isi" stroke-dasharray="${(kl * nilai / 100).toFixed(1)} ${kl.toFixed(1)}"/></svg><div><b class="angka">${nilai}</b><span>/100</span><p>${kel === 'bagus' ? 'CV kamu sudah kuat. Sesuaikan kata kunci dengan tiap lowongan.' : kel === 'cukup' ? 'Sudah lumayan. Beresi saran di bawah supaya lebih menonjol.' : 'Masih ada yang penting belum diisi.'}</p></div></section>
    <div class="daftar-cek">${[...daftar].sort((a, b) => urutan[a.status] - urutan[b.status]).map((x) => `<div class="cek-item ${x.status}"><span class="cek-ikon">${ikon(ik[x.status])}</span><div class="tengah"><b>${esc(x.judul)} <small class="status">${label[x.status]}</small></b><p>${esc(x.ket)}</p></div>${x.status !== 'ok' && x.ke ? `<button type="button" class="btn kecil" data-ke="${x.ke}">Perbaiki</button>` : ''}</div>`).join('')}</div>
    <section class="kartu tips-umum"><h2>${ikon('lampu')}Sebelum mengirim</h2><ul>
      <li>Simpan versi CV terpisah per jenis lowongan (menu <b>CV saya → Duplikat</b>), lalu sesuaikan headline, ringkasan, dan keahlian dengan kata kunci di iklan lowongan.</li>
      <li>Untuk portal lowongan, unggah PDF dari template ATS. Teks di PDF Bikin CV bisa dibaca mesin, tidak berupa gambar.</li>
      <li>Beri nama berkas yang jelas: <b>CV - Nama Lengkap - Posisi.pdf</b>.</li>
      <li>Baca ulang untuk salah ketik, dan pastikan nomor WhatsApp aktif.</li></ul></section>
  </div>`;
}

// ---------- Pratinjau ----------
let tLihat;
function jadwalPratinjau(segera = false) {
  clearTimeout(tLihat);
  tLihat = setTimeout(gambarPratinjau, segera ? 0 : 140);
}
async function gambarPratinjau() {
  const c = cv();
  if (!fontSiap(c.desain.font)) {
    $('#halaman').classList.add('memuat');
    try { await siapkanFont(c.desain.font); } catch { toast('Font gagal dimuat. Periksa koneksi lalu muat ulang.', { jenis: 'galat' }); return; }
    $('#halaman').classList.remove('memuat');
  }
  UI.hasil = tata(c);
  const n = UI.hasil.halaman.length;
  $('#halaman').innerHTML = UI.hasil.halaman.map((_, i) => `<div class="kertas-wadah">${halamanSVG(UI.hasil, i, { id: 'p' })}<span class="no-hal">${i + 1}/${n}</span></div>`).join('');
  $('#infoHal').innerHTML = `${n} halaman · ${c.desain.kertas === 'a4' ? 'A4' : 'Letter'}${n > 2 ? ` <span class="lencana peringatan">${ikon('peringatan')}lebih dari 2</span>` : ''}`;
  $('#tabLihatN').textContent = n;
  if (UI.tab === 'periksa') panelPeriksa($('#edit'));
  if (UI.tab === 'desain') gambarMiniatur();
}
function aturZoom() { $('#halaman').style.setProperty('--zoom', UI.zoom ? UI.zoom : ''); $('#halaman').classList.toggle('pas', !UI.zoom); $('#nilaiZoom').textContent = UI.zoom ? Math.round(UI.zoom * 100) + '%' : 'Pas'; }

// ---------- Tab ----------
function bukaTab(t) {
  UI.tab = t;
  document.body.dataset.tab = t;
  $$('#tabs [data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === t));
  const el = $('#edit');
  if (t === 'isi') panelIsi(el); else if (t === 'desain') panelDesain(el); else if (t === 'periksa') panelPeriksa(el);
  if (t !== 'lihat') el.scrollTop = 0;
  if (t === 'lihat') jadwalPratinjau(true);
}

// ---------- Ubah data ----------
let tSimpan;
function tandaiSimpan() {
  simpan();
  const s = $('#statusSimpan'); s.textContent = 'Menyimpan…'; s.classList.add('sibuk');
  clearTimeout(tSimpan); tSimpan = setTimeout(() => { s.textContent = 'Tersimpan'; s.classList.remove('sibuk'); }, 500);
  jadwalPratinjau();
}
function cariEntri(el) {
  const s = el.closest('[data-s]')?.dataset.s, id = el.closest('[data-id]')?.dataset.id;
  return { s, id, e: id ? cv()[s]?.find((x) => x.id === id) : null };
}
function ubahNilai(el) {
  const c = cv(), { s, e } = cariEntri(el);
  if (el.dataset.bagian) {
    const bt = el.closest('[data-bt]'), f = bt.dataset.bt;
    const b = bt.querySelector('[data-bagian="b"]').value, t = bt.querySelector('[data-bagian="t"]').value;
    const v = t ? (b ? `${t}-${b}` : t) : '';
    if (e) e[f] = v;
  } else {
    const f = el.dataset.f;
    const v = el.type === 'checkbox' ? el.checked : el.value;
    if (s === 'pribadi') c.pribadi[f] = v;
    else if (f === 'ringkasan') c.ringkasan = v;
    else if (e) e[f] = v;
    if (e && f === 'sekarang') { const sel = el.closest('.entri').querySelectorAll('[data-bt="selesai"] select'); sel.forEach((x) => { x.disabled = v; }); }
    const h = el.closest('.bidang')?.querySelector('[data-hitung]');
    if (h) h.textContent = f === 'ringkasan' ? `${v.trim().split(/\s+/).filter(Boolean).length} kata` : `${v.split('\n').filter((x) => x.trim()).length} butir`;
  }
  if (e) {
    const box = el.closest('.entri'), d = DEF[s];
    box.querySelector('.entri-judul').textContent = d.judul(e);
    box.querySelector('.entri-sub').textContent = d.sub(e).filter(Boolean).join(' · ');
  }
  tandaiSimpan();
}

function pasangEditor() {
  const ed = $('#edit');
  ed.addEventListener('input', (e) => {
    const t = e.target;
    if (t.matches('[data-f]') && t.type !== 'checkbox' && t.tagName !== 'SELECT') ubahNilai(t);
    else if (t.matches('[data-judul]')) { const c = cv(); if (t.value.trim()) c.judul[t.dataset.judul] = t.value; else delete c.judul[t.dataset.judul]; tandaiSimpan(); }
    else if (t.matches('[data-desain]')) {
      const c = cv(); c.desain[t.dataset.desain] = Number(t.value);
      const lbl = ed.querySelector(`[data-nilai="${t.dataset.desain}"]`);
      if (lbl) lbl.textContent = t.dataset.desain === 'ukuran' ? `${Number(t.value).toFixed(1)} pt` : `${Math.round(t.value * 100)}%`;
      tandaiSimpan();
    } else if (t.matches('[data-aksen-bebas]')) { cv().desain.aksen = t.value; $$('[data-aksen]').forEach((b) => b.setAttribute('aria-pressed', 'false')); tandaiSimpan(); }
  });
  ed.addEventListener('change', (e) => {
    const t = e.target;
    if (t.matches('[data-bagian]') || (t.matches('[data-f]') && (t.type === 'checkbox' || t.tagName === 'SELECT'))) ubahNilai(t);
    else if (t.matches('[data-aksi="foto"]')) { const f = t.files[0]; t.value = ''; if (f) potongFoto(f); }
    else if (t.matches('[data-desain-cek]')) { cv().desain[t.dataset.desainCek] = t.checked; tandaiSimpan(); }
  });
  ed.addEventListener('click', async (e) => {
    const b = e.target.closest('button, [data-aksi]');
    if (!b || b.matches('input')) return;
    const c = cv();
    const s = b.closest('[data-s]')?.dataset.s;
    const aksi = b.dataset.aksi;
    if (aksi === 'seksi') { UI.buka.has(s) ? UI.buka.delete(s) : UI.buka.add(s); gambarSeksi(s); return; }
    if (aksi === 'entri') { const { id } = cariEntri(b); UI.bukaEntri.has(id) ? UI.bukaEntri.delete(id) : UI.bukaEntri.add(id); gambarSeksi(s); return; }
    if (aksi === 'tambah') {
      const x = ENTRI_BARU[s](); c[s].push(x); UI.bukaEntri.add(x.id); gambarSeksi(s); tandaiSimpan();
      const el = $(`#edit .entri[data-id="${x.id}"]`); el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); el?.querySelector('input, textarea')?.focus({ preventScroll: true });
      return;
    }
    if (aksi === 'naik' || aksi === 'turun') {
      const { id } = cariEntri(b), arr = c[s], i = arr.findIndex((x) => x.id === id), j = i + (aksi === 'naik' ? -1 : 1);
      if (j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]]; gambarSeksi(s); tandaiSimpan();
      $(`#edit .entri[data-id="${id}"] [data-aksi="${aksi}"]`)?.focus();
      return;
    }
    if (aksi === 'menu-entri') { menuEntri(s, cariEntri(b).id); return; }
    if (aksi === 'contoh') { bukaContoh(s, b); return; }
    if (aksi === 'hapus-foto') { c.pribadi.foto = ''; gambarSeksi('pribadi'); tandaiSimpan(); return; }
    if (b.dataset.template) {
      const t = b.dataset.template;
      if (c.desain.template !== t) { c.desain.template = t; if (!c.desain.fontDipilih) c.desain.font = TEMPLATE[t].font; panelDesain($('#edit')); tandaiSimpan(); }
      return;
    }
    if (b.dataset.aksen) { c.desain.aksen = b.dataset.aksen; $$('[data-aksen]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('[data-aksen-bebas]').value = b.dataset.aksen; tandaiSimpan(); return; }
    if (b.dataset.font) { c.desain.font = b.dataset.font; c.desain.fontDipilih = true; $$('[data-font]').forEach((x) => x.setAttribute('aria-pressed', x === b)); tandaiSimpan(); return; }
    if (b.closest('[data-pilih]') && b.dataset.v) { const k = b.closest('[data-pilih]').dataset.pilih; c.desain[k] = b.dataset.v; panelDesain($('#edit')); tandaiSimpan(); return; }
    if (b.dataset.urut) {
      const sx = b.closest('[data-s]').dataset.s, i = c.urutan.indexOf(sx), j = i + Number(b.dataset.urut);
      [c.urutan[i], c.urutan[j]] = [c.urutan[j], c.urutan[i]]; panelDesain($('#edit')); tandaiSimpan();
      $(`#edit .urut-baris[data-s="${sx}"] [data-urut="${b.dataset.urut}"]`)?.focus();
      return;
    }
    if (b.matches('[data-tampil]')) { const sx = b.closest('[data-s]').dataset.s; c.sembunyi[sx] = !c.sembunyi[sx]; if (!c.sembunyi[sx]) delete c.sembunyi[sx]; panelDesain($('#edit')); tandaiSimpan(); return; }
    if (aksi === 'pas') { pasSatuHalaman(); return; }
    if (b.dataset.ke) {
      const ke = b.dataset.ke;
      if (ke === 'desain') { bukaTab('desain'); return; }
      UI.buka.add(ke); bukaTab('isi');
      const el = $(`#edit .seksi[data-s="${ke}"]`); el?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  });
}

function menuEntri(s, id) {
  const c = cv(), e = c[s].find((x) => x.id === id);
  const d = modal(DEF[s].judul(e), `<div class="menu-daftar">
    <button type="button" data-m="salin">${ikon('salin')}<span>Duplikat entri</span></button>
    <button type="button" data-m="sembunyi">${ikon(e.sembunyi ? 'mata' : 'mataTutup')}<span>${e.sembunyi ? 'Tampilkan lagi di CV' : 'Sembunyikan dari CV (tetap tersimpan)'}</span></button>
    <button type="button" data-m="hapus" class="bahaya">${ikon('hapus')}<span>Hapus</span></button></div>`, { kelas: 'kecil' });
  d.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-m]'); if (!b) return;
    const i = c[s].findIndex((x) => x.id === id);
    if (b.dataset.m === 'salin') { const x = { ...JSON.parse(JSON.stringify(e)), id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }; c[s].splice(i + 1, 0, x); UI.bukaEntri.add(x.id); toast('Entri diduplikat'); }
    if (b.dataset.m === 'sembunyi') { e.sembunyi = !e.sembunyi; toast(e.sembunyi ? 'Disembunyikan dari CV' : 'Ditampilkan lagi'); }
    if (b.dataset.m === 'hapus') {
      const [x] = c[s].splice(i, 1);
      toast('Entri dihapus', { aksi: 'Urungkan', onAksi: () => { c[s].splice(i, 0, x); gambarSeksi(s); tandaiSimpan(); } });
    }
    d.close(); gambarSeksi(s); tandaiSimpan();
  });
}

function bukaContoh(s, tombol) {
  const bhs = cv().desain.bahasa;
  const t = TIPS[s] || TIPS.pengalaman;
  const daftar = (t.contoh?.[bhs] || t.contoh?.id || TIPS.pengalaman.contoh[bhs]);
  const area = s === 'ringkasan' ? $('#edit [data-f="ringkasan"]') : tombol.closest('.bidang').querySelector('textarea');
  const d = modal(s === 'ringkasan' ? 'Contoh ringkasan' : 'Contoh kalimat', `
    <p class="kecil redup">Klik contoh untuk ${s === 'ringkasan' ? 'memakainya' : 'menambahkannya sebagai butir baru'}, lalu <b>ganti angka & detailnya dengan pengalamanmu yang sebenarnya</b>.</p>
    <div class="daftar-contoh">${daftar.map((x, i) => `<button type="button" class="contoh" data-i="${i}">${esc(x)}</button>`).join('')}</div>
    ${s !== 'ringkasan' ? `<h3 class="sub-judul">Kata kerja pembuka</h3><div class="chip-wrap">${KATA_KERJA[bhs].map((k) => `<button type="button" class="chip" data-kk="${esc(k)}">${esc(k)}</button>`).join('')}</div>` : ''}`, { kelas: 'lebar' });
  d.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-i], [data-kk]'); if (!b) return;
    if (b.dataset.kk) { area.value = (area.value.trim() ? area.value.replace(/\s*$/, '\n') : '') + b.dataset.kk + ' '; }
    else if (s === 'ringkasan') area.value = daftar[b.dataset.i];
    else area.value = (area.value.trim() ? area.value.replace(/\s*$/, '\n') : '') + daftar[b.dataset.i];
    ubahNilai(area); d.close();
    area.focus(); area.setSelectionRange(area.value.length, area.value.length);
  });
}

// ---------- Foto ----------
function potongFoto(file) {
  if (!file.type.startsWith('image/')) { toast('Pilih berkas gambar (JPG/PNG)', { jenis: 'galat' }); return; }
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onerror = () => { URL.revokeObjectURL(url); toast('Gambar tidak bisa dibaca', { jenis: 'galat' }); };
  img.onload = () => {
    const st = { z: 1, x: 0, y: 0 };
    const d = modal('Atur foto', `<div class="potong"><canvas width="280" height="280" class="kanvas-foto"></canvas>
      <div class="geser"><label>Perbesar</label><input type="range" min="1" max="3" step="0.01" value="1" data-g="z"></div>
      <div class="geser"><label>Geser kiri–kanan</label><input type="range" min="-1" max="1" step="0.01" value="0" data-g="x"></div>
      <div class="geser"><label>Geser atas–bawah</label><input type="range" min="-1" max="1" step="0.01" value="0" data-g="y"></div>
      <p class="kecil redup">Pakai foto formal dengan latar polos, wajah terlihat jelas. Foto disimpan kecil (±30 KB) di perangkatmu.</p></div>`,
    { kelas: 'kecil', kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn utama" data-ok>Pakai foto</button>', onTutup: () => URL.revokeObjectURL(url) });
    const kv = d.querySelector('canvas'), g = kv.getContext('2d');
    const gambar = (ctx, n) => {
      const sisi = Math.min(img.naturalWidth, img.naturalHeight) / st.z;
      const sx = (img.naturalWidth - sisi) / 2 * (1 + st.x), sy = (img.naturalHeight - sisi) / 2 * (1 + st.y);
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, n, n);
      ctx.drawImage(img, Math.max(0, Math.min(img.naturalWidth - sisi, sx)), Math.max(0, Math.min(img.naturalHeight - sisi, sy)), sisi, sisi, 0, 0, n, n);
    };
    const pratinjau = () => {
      gambar(g, 280);
      g.save(); g.fillStyle = 'rgba(15,23,42,.55)'; g.beginPath(); g.rect(0, 0, 280, 280); g.arc(140, 140, 136, 0, Math.PI * 2, true); g.fill('evenodd'); g.restore();
    };
    d.querySelectorAll('[data-g]').forEach((r) => r.addEventListener('input', () => { st[r.dataset.g] = Number(r.value); pratinjau(); }));
    pratinjau();
    d.querySelector('[data-ok]').onclick = () => {
      const c = document.createElement('canvas'); c.width = c.height = 360;
      gambar(c.getContext('2d'), 360);
      cv().pribadi.foto = c.toDataURL('image/jpeg', 0.86);
      if (!TEMPLATE[cv().desain.template].foto) toast('Foto tersimpan. Template ATS tidak menampilkan foto; pilih Profesional/Dua Kolom/Kreatif di tab Desain.');
      d.close(); gambarSeksi('pribadi'); tandaiSimpan();
    };
  };
  img.src = url;
}

// ---------- Pas 1 halaman ----------
async function pasSatuHalaman() {
  const c = cv(), d = c.desain;
  if (!fontSiap(d.font)) await siapkanFont(d.font);
  const awal = { ukuran: d.ukuran, spasi: d.spasi };
  if (tata(c).halaman.length === 1) {
    // sudah 1 halaman: coba besarkan sedikit supaya tidak terlalu kosong
    for (let u = d.ukuran; u <= 11; u += 0.25) { d.ukuran = u; if (tata(c).halaman.length > 1) { d.ukuran = u - 0.25; break; } }
    toast(d.ukuran !== awal.ukuran ? `Sudah 1 halaman; huruf dibesarkan ke ${d.ukuran} pt supaya penuh` : 'CV sudah 1 halaman');
  } else {
    let ok = false;
    outer: for (const sp of [1, 0.95, 0.9, 0.85]) for (let u = Math.min(awal.ukuran, 10.5); u >= 9; u -= 0.25) {
      d.spasi = Math.min(awal.spasi, sp); d.ukuran = u;
      if (tata(c).halaman.length === 1) { ok = true; break outer; }
    }
    if (!ok) { Object.assign(d, awal); toast('Isi terlalu banyak untuk 1 halaman. Ringkas butir yang lama atau sembunyikan bagian yang kurang relevan.', { jenis: 'peringatan' }); return; }
    toast(`Jadi 1 halaman: huruf ${d.ukuran} pt, jarak ${Math.round(d.spasi * 100)}%`, { aksi: 'Urungkan', onAksi: () => { Object.assign(d, awal); if (UI.tab === 'desain') panelDesain($('#edit')); tandaiSimpan(); } });
  }
  if (UI.tab === 'desain') panelDesain($('#edit'));
  tandaiSimpan();
}

// ---------- PDF ----------
async function unduhPDF() {
  const t = $('#tblPDF');
  const c = cv();
  if (!c.pribadi.nama.trim()) { toast('Isi nama dulu sebelum mengunduh', { jenis: 'peringatan' }); UI.buka.add('pribadi'); bukaTab('isi'); return; }
  t.disabled = true; const asli = t.innerHTML; t.innerHTML = `<span class="putar"></span><span class="lbl-tbl">Membuat PDF…</span>`;
  try {
    if (!fontSiap(c.desain.font)) await siapkanFont(c.desain.font);
    const { buatPDF } = await import('./pdf.js');
    const hasil = tata(c);
    const kata = c.keahlian.flatMap((e) => e.isi.split(',')).map((x) => x.trim()).filter(Boolean).slice(0, 30);
    const bytes = await buatPDF(hasil, { judul: `CV - ${c.pribadi.nama.trim()}${c.pribadi.headline ? ' - ' + c.pribadi.headline.trim() : ''}`, penulis: c.pribadi.nama.trim(), kata });
    const nama = `CV - ${c.pribadi.nama.trim()}${c.pribadi.headline ? ' - ' + c.pribadi.headline.trim() : ''}`.replace(/[\\/:*?"<>|]+/g, '').slice(0, 90) + '.pdf';
    unduhFile(nama, new Blob([bytes], { type: 'application/pdf' }));
    toast(`PDF diunduh (${hasil.halaman.length} halaman, ${Math.max(1, Math.round(bytes.length / 1024))} KB)`);
  } catch (err) {
    console.error(err);
    toast('Gagal membuat PDF. Periksa koneksi (pustaka PDF dimuat saat pertama kali) lalu coba lagi.', { jenis: 'galat' });
  } finally { t.disabled = false; t.innerHTML = asli; }
}

// ---------- Menu CV ----------
function judulAtas() { $('#namaCV').textContent = cv().nama; document.title = `${cv().nama} · Bikin CV`; }
function gantiCV() {
  UI.bukaEntri.clear(); UI.buka = new Set(['pribadi']); UI.hasil = null;
  judulAtas(); bukaTab(UI.tab);
  jadwalPratinjau(true);
}
function menuCV() {
  const D = data();
  const tgl = (t) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  const d = modal('CV saya', `
    <div class="daftar-cv">${D.daftar.map((c) => `<div class="cv-baris ${c.id === D.aktif ? 'aktif' : ''}" data-cv="${esc(c.id)}">
      <button type="button" class="cv-pilih" data-m="buka"><span class="cv-ikon">${ikon('dokumen')}</span><span class="tengah"><b>${esc(c.nama)}</b><small>${esc(TEMPLATE[c.desain.template]?.nama || '')} · diubah ${tgl(c.diubah)}</small></span>${c.id === D.aktif ? `<span class="lencana">dibuka</span>` : ''}</button>
      <div class="cv-alat"><button type="button" class="btn ikon polos" data-m="ganti-nama" aria-label="Ganti nama">${ikon('pensil')}</button><button type="button" class="btn ikon polos" data-m="duplikat" aria-label="Duplikat">${ikon('salin')}</button><button type="button" class="btn ikon polos" data-m="ekspor" aria-label="Ekspor .json">${ikon('unduh')}</button><button type="button" class="btn ikon polos bahaya" data-m="hapus" aria-label="Hapus">${ikon('hapus')}</button></div></div>`).join('')}</div>
    <h3 class="sub-judul">Buat CV baru</h3>
    <div class="grid-baru">
      <button type="button" class="kartu-baru" data-baru="kosong">${ikon('tambah')}<b>CV kosong</b><small>Mulai dari nol</small></button>
      <button type="button" class="kartu-baru" data-baru="id">${ikon('dokumen')}<b>Dari contoh (ID)</b><small>Contoh lengkap berbahasa Indonesia</small></button>
      <button type="button" class="kartu-baru" data-baru="en">${ikon('bola')}<b>Dari contoh (EN)</b><small>Sample CV in English</small></button>
      <label class="kartu-baru">${ikon('unggah')}<b>Impor .json</b><small>Dari cadangan Bikin CV</small><input type="file" accept=".json,application/json" data-impor hidden></label>
    </div>
    <p class="kecil redup">${ikon('info')}Tip: buat satu CV per jenis lowongan (Duplikat), lalu sesuaikan kata kuncinya.</p>`, { kelas: 'lebar' });
  d.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-m], [data-baru]'); if (!b) return;
    if (b.dataset.baru) {
      const nama = b.dataset.baru === 'kosong' ? `CV ${data().daftar.length + 1}` : null;
      tambahCV(b.dataset.baru === 'kosong' ? cvKosong(nama) : contoh(b.dataset.baru));
      d.close(); gantiCV(); toast('CV baru dibuat'); return;
    }
    const id = b.closest('[data-cv]').dataset.cv, c = data().daftar.find((x) => x.id === id);
    if (b.dataset.m === 'buka') { pilihCV(id); d.close(); gantiCV(); }
    else if (b.dataset.m === 'ganti-nama') {
      const m = modal('Ganti nama CV', `<label class="bidang"><span>Nama (hanya untuk daftar ini)</span><input type="text" data-nama value="${esc(c.nama)}" maxlength="60"></label>`, { kelas: 'kecil', kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn utama" data-ok>Simpan</button>' });
      const i = m.querySelector('[data-nama]'); i.select();
      const ok = () => { if (i.value.trim()) { c.nama = i.value.trim(); simpan(); judulAtas(); } m.close(); d.close(); menuCV(); };
      m.querySelector('[data-ok]').onclick = ok; i.onkeydown = (ev) => { if (ev.key === 'Enter') ok(); };
    } else if (b.dataset.m === 'duplikat') { duplikat(c, `${c.nama} (salinan)`); d.close(); gantiCV(); toast('CV diduplikat dan dibuka'); }
    else if (b.dataset.m === 'ekspor') unduhFile(`${c.nama.replace(/[\\/:*?"<>|]+/g, '')}.json`, eksporCV(c));
    else if (b.dataset.m === 'hapus') {
      if (!(await konfirmasi(`Hapus "${c.nama}"? Tidak bisa dibatalkan.`, { ya: 'Hapus' }))) return;
      hapusCV(id); d.close(); gantiCV(); toast('CV dihapus');
    }
  });
  d.querySelector('[data-impor]').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { imporCV(await f.text()); d.close(); gantiCV(); toast('CV diimpor'); } catch (err) { toast(err.message || 'Berkas tidak valid', { jenis: 'galat' }); }
  });
}

// ---------- Tema ----------
const TEMA = ['auto', 'terang', 'gelap'];
function aturTema(t) {
  try { localStorage.setItem('bikincv-tema', t); } catch { /* penuh */ }
  const gelap = t === 'gelap' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.tema = gelap ? 'gelap' : 'terang';
  $('meta[name="theme-color"]')?.setAttribute('content', gelap ? '#0d1117' : '#f4f6fb');
  const b = $('#tblTema'), nama = { auto: 'Tema: ikut sistem', terang: 'Tema: terang', gelap: 'Tema: gelap' }[t];
  b.innerHTML = ikon(t === 'auto' ? 'tema' : t === 'terang' ? 'matahari' : 'bulan'); b.title = nama; b.setAttribute('aria-label', nama + ' (klik untuk ganti)');
}
const temaKini = () => { try { return localStorage.getItem('bikincv-tema') || 'auto'; } catch { return 'auto'; } };

// ---------- Mulai ----------
function mulai() {
  aturTema(temaKini());
  $('#tblTema').addEventListener('click', () => { const t = TEMA[(TEMA.indexOf(temaKini()) + 1) % 3]; aturTema(t); toast({ auto: 'Tema mengikuti sistem', terang: 'Tema terang', gelap: 'Tema gelap' }[t]); });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { if (temaKini() === 'auto') aturTema('auto'); });
  const D = muat();
  pasangEditor();
  $$('#tabs [data-tab]').forEach((b) => b.addEventListener('click', () => bukaTab(b.dataset.tab)));
  $('#tblPDF').addEventListener('click', unduhPDF);
  $('#tblCV').addEventListener('click', menuCV);
  $('#zoomKecil').onclick = () => { UI.zoom = Math.max(0.4, (UI.zoom || lebarPas()) - 0.1); aturZoom(); };
  $('#zoomBesar').onclick = () => { UI.zoom = Math.min(2, (UI.zoom || lebarPas()) + 0.1); aturZoom(); };
  $('#zoomPas').onclick = () => { UI.zoom = 0; aturZoom(); };
  window.addEventListener('cv-penuh', () => toast('Penyimpanan perangkat penuh. Hapus CV lama atau foto besar.', { jenis: 'galat' }));
  window.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); simpan(true); toast('Tersimpan'); } });
  UI.layar.addEventListener('change', () => { if (!UI.layar.matches && UI.tab === 'lihat') bukaTab('isi'); });
  judulAtas();
  bukaTab('isi');
  aturZoom();
  siapkanFont(cv().desain.font).then(() => jadwalPratinjau(true)).catch(() => toast('Font gagal dimuat', { jenis: 'galat' }));
  if (D.baru) {
    delete D.baru; simpan();
    const d = modal('Selamat datang di Bikin CV 👋', `<div class="sambut">
      <p>Buat CV rapi dan <b>ramah ATS</b> dalam beberapa menit. PDF berisi teks asli, jadi bisa dibaca sistem rekrutmen.</p>
      <ul><li>${ikon('dokumen')}5 template, termasuk 3 yang aman untuk ATS</li><li>${ikon('lampu')}Tips dan contoh kalimat di tiap bagian</li><li>${ikon('cek')}Pemeriksa CV: skor & saran perbaikan</li><li>${ikon('perisai')}Tanpa akun. Data tersimpan di perangkatmu saja</li></ul></div>`,
    { kelas: 'kecil', kaki: '<button type="button" class="btn" data-m="kosong">Mulai dari nol</button><button type="button" class="btn utama" data-m="contoh">Lihat contoh dulu</button>' });
    d.querySelector('[data-m="kosong"]').onclick = () => { d.close(); simpan(); };
    d.querySelector('[data-m="contoh"]').onclick = () => { const lama = aktif(); const c = contoh('id'); tambahCV(c); if (!lama.pribadi.nama) hapusCV(lama.id); pilihCV(c.id); d.close(); gantiCV(); };
  }
}
function lebarPas() { const w = $('#halaman').clientWidth - 32; return Math.min(1.25, w / ((UI.hasil?.W || 595) * 1.333)); }
mulai();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.__cv = { data, aktif, tata };
