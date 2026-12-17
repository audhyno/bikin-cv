// Pemeriksa kelengkapan & ramah-ATS. Aturan sederhana yang bisa dijelaskan, bukan AI.
import { TEMPLATE } from './tata.js';

const kata = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const butir = (s) => String(s || '').split('\n').map((x) => x.replace(/^\s*[-•*·▪●–]\s*/, '').trim()).filter(Boolean);
const LEMAH = /^(bertanggung jawab|tanggung jawab|responsible for|duties included|tugas(nya)?\b|membantu\b)/i;
const SAYA = /\b(saya|aku|I|my)\b/;

// Hasil: daftar { id, status: 'ok'|'saran'|'perlu', judul, ket, ke: bagian form }
export function periksa(cv, hasil) {
  const p = cv.pribadi, out = [];
  const tambah = (status, judul, ket, ke) => out.push({ status, judul, ket, ke });
  const tampil = (id) => !cv.sembunyi[id];

  tambah(p.nama.trim() ? 'ok' : 'perlu', 'Nama lengkap', p.nama.trim() ? 'Terisi.' : 'Isi nama lengkapmu.', 'pribadi');
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(p.email.trim());
  tambah(emailOk ? 'ok' : 'perlu', 'Email', emailOk ? 'Format email benar.' : p.email ? 'Format email sepertinya salah.' : 'Perekrut perlu email untuk menghubungimu.', 'pribadi');
  const digit = p.telepon.replace(/\D/g, '').length;
  tambah(digit >= 9 ? 'ok' : 'perlu', 'Nomor telepon / WhatsApp', digit >= 9 ? 'Terisi.' : 'Tambahkan nomor yang aktif (sebaiknya ada WhatsApp).', 'pribadi');
  tambah(p.headline.trim() ? 'ok' : 'saran', 'Headline / posisi tujuan', p.headline.trim() ? 'Terisi.' : 'Tulis posisi yang kamu lamar di bawah nama, mis. "Staf Keuangan".', 'pribadi');

  const nr = kata(cv.ringkasan);
  if (!tampil('ringkasan') || !nr) tambah('saran', 'Ringkasan', 'Ringkasan 2–4 kalimat membantu perekrut menangkap profilmu dalam 6 detik.', 'ringkasan');
  else if (nr < 25) tambah('saran', 'Ringkasan', `Baru ${nr} kata. Idealnya 40–80 kata.`, 'ringkasan');
  else if (nr > 110) tambah('saran', 'Ringkasan', `${nr} kata, agak panjang. Ringkas jadi 40–80 kata.`, 'ringkasan');
  else tambah('ok', 'Ringkasan', `${nr} kata, pas.`, 'ringkasan');

  const peng = cv.pengalaman.filter((e) => !e.sembunyi && (e.posisi || e.perusahaan));
  const adaLain = cv.proyek.some((e) => e.nama) || cv.organisasi.some((e) => e.peran || e.nama);
  if (!peng.length) tambah(adaLain ? 'saran' : 'perlu', 'Pengalaman', adaLain ? 'Belum ada pengalaman kerja; proyek/organisasi sudah membantu. Magang atau kerja paruh waktu juga boleh dimasukkan.' : 'Tambahkan pengalaman kerja, magang, proyek, atau organisasi.', 'pengalaman');
  else {
    const kurang = peng.filter((e) => butir(e.poin).length < 2);
    tambah(kurang.length ? 'saran' : 'ok', 'Butir pencapaian', kurang.length ? `${kurang.map((e) => e.posisi || e.perusahaan).join(', ')}: tambahkan 3–5 butir pencapaian.` : 'Setiap pengalaman punya butir pencapaian.', 'pengalaman');
    const tglSalah = peng.filter((e) => !e.mulai || (!e.sekarang && !e.selesai) || (!e.sekarang && e.selesai && e.mulai && e.selesai < e.mulai));
    tambah(tglSalah.length ? 'perlu' : 'ok', 'Tanggal pengalaman', tglSalah.length ? `Periksa tanggal mulai/selesai: ${tglSalah.map((e) => e.posisi || e.perusahaan).join(', ')}.` : 'Semua tanggal lengkap dan urut.', 'pengalaman');
  }
  const semuaButir = [...cv.pengalaman, ...cv.proyek, ...cv.organisasi].filter((e) => !e.sembunyi).flatMap((e) => butir(e.poin));
  if (semuaButir.length >= 3) {
    const angka = semuaButir.filter((b) => /\d/.test(b)).length / semuaButir.length;
    tambah(angka >= 0.5 ? 'ok' : 'saran', 'Hasil terukur', angka >= 0.5 ? `${Math.round(angka * 100)}% butir memakai angka. Mantap!` : `Baru ${Math.round(angka * 100)}% butir yang memakai angka. Tambahkan hasil terukur (%, jumlah, waktu, rupiah).`, 'pengalaman');
    const lemah = semuaButir.filter((b) => LEMAH.test(b));
    if (lemah.length) tambah('saran', 'Kata kerja aktif', `${lemah.length} butir diawali "bertanggung jawab/membantu". Ganti dengan kata kerja hasil, mis. "Mengelola", "Meningkatkan".`, 'pengalaman');
    const saya = semuaButir.filter((b) => SAYA.test(b));
    if (saya.length) tambah('saran', 'Tanpa kata "saya"', `${saya.length} butir memakai "saya/I". Di CV, langsung mulai dengan kata kerja.`, 'pengalaman');
    const panjang = semuaButir.filter((b) => kata(b) > 32);
    if (panjang.length) tambah('saran', 'Butir terlalu panjang', `${panjang.length} butir lebih dari 32 kata. Pecah atau ringkas supaya mudah dipindai.`, 'pengalaman');
  }
  tambah(cv.pendidikan.some((e) => !e.sembunyi && (e.institusi || e.gelar)) ? 'ok' : 'perlu', 'Pendidikan', cv.pendidikan.length ? 'Terisi.' : 'Tambahkan pendidikan terakhir.', 'pendidikan');
  const nSkill = cv.keahlian.filter((e) => !e.sembunyi).flatMap((e) => e.isi.split(/[,;\n]/)).map((x) => x.trim()).filter(Boolean).length;
  tambah(nSkill >= 5 ? 'ok' : 'saran', 'Keahlian (kata kunci)', nSkill >= 5 ? `${nSkill} keahlian tercantum.` : `Baru ${nSkill} keahlian. Tambahkan 6–15 keahlian yang sesuai lowongan; ATS mencocokkan kata kunci ini.`, 'keahlian');

  const n = hasil?.halaman.length || 1;
  tambah(n <= 2 ? 'ok' : 'saran', 'Panjang CV', n <= 2 ? `${n} halaman.` : `${n} halaman. Usahakan 1–2 halaman: pakai tombol "Pas 1 halaman" atau ringkas butir lama.`, 'desain');
  const t = TEMPLATE[cv.desain.template];
  tambah(t?.ats ? 'ok' : 'saran', 'Ramah ATS', t?.ats ? `Template ${t.nama} satu kolom, mudah dibaca sistem ATS.` : `Template ${t?.nama} dua kolom: bagus untuk dikirim langsung/dicetak, tapi untuk portal lowongan (ATS) lebih aman pakai ATS Klasik/Modern/Profesional.`, 'desain');
  if (!p.linkedin.trim()) tambah('saran', 'LinkedIn', 'Tambahkan URL LinkedIn, banyak perekrut mengeceknya.', 'pribadi');
  return out;
}

export function skor(daftar) {
  const bobot = { perlu: 0, saran: 0.5, ok: 1 };
  return Math.round((daftar.reduce((s, x) => s + bobot[x.status], 0) / Math.max(1, daftar.length)) * 100);
}
