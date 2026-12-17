// Penyimpanan banyak CV di perangkat (localStorage).
import { uid } from './util.js';
import { SEKSI } from './teks.js';

const KUNCI = 'bikincv-v1';
export const AKSEN = ['#1f3a68', '#2457c5', '#0f766e', '#15803d', '#9f1239', '#6d28d9', '#c2410c', '#1f2937'];

export function cvKosong(nama = 'CV saya') {
  return {
    id: uid(), nama, dibuat: Date.now(), diubah: Date.now(),
    desain: { template: 'modern', aksen: AKSEN[1], font: 'lato', ukuran: 10, spasi: 1, kertas: 'a4', bahasa: 'id', foto: true },
    pribadi: { nama: '', headline: '', email: '', telepon: '', lokasi: '', linkedin: '', situs: '', foto: '' },
    ringkasan: '',
    pengalaman: [], pendidikan: [], keahlian: [], proyek: [], sertifikat: [], organisasi: [], bahasa: [],
    urutan: [...SEKSI], sembunyi: {}, judul: {},
  };
}

export const ENTRI_BARU = {
  pengalaman: () => ({ id: uid(), posisi: '', perusahaan: '', lokasi: '', mulai: '', selesai: '', sekarang: false, poin: '' }),
  pendidikan: () => ({ id: uid(), institusi: '', gelar: '', lokasi: '', mulai: '', selesai: '', sekarang: false, nilai: '', poin: '' }),
  keahlian: () => ({ id: uid(), grup: '', isi: '' }),
  proyek: () => ({ id: uid(), nama: '', peran: '', tautan: '', mulai: '', selesai: '', sekarang: false, poin: '' }),
  sertifikat: () => ({ id: uid(), nama: '', penerbit: '', tanggal: '', kredensial: '' }),
  organisasi: () => ({ id: uid(), peran: '', nama: '', lokasi: '', mulai: '', selesai: '', sekarang: false, poin: '' }),
  bahasa: () => ({ id: uid(), nama: '', tingkat: 'mahir' }),
};

let D = null;
export const data = () => D;
export const aktif = () => D.daftar.find((c) => c.id === D.aktif) || D.daftar[0];

function lengkapi(cv) {
  const k = cvKosong();
  for (const x of Object.keys(k)) if (cv[x] === undefined) cv[x] = k[x];
  cv.desain = { ...k.desain, ...cv.desain };
  cv.pribadi = { ...k.pribadi, ...cv.pribadi };
  for (const s of SEKSI) if (!cv.urutan.includes(s)) cv.urutan.push(s);
  cv.urutan = cv.urutan.filter((s) => SEKSI.includes(s));
  return cv;
}
export function muat() {
  try { D = JSON.parse(localStorage.getItem(KUNCI)); } catch { D = null; }
  if (!D || !Array.isArray(D.daftar) || !D.daftar.length) {
    const cv = cvKosong();
    D = { aktif: cv.id, daftar: [cv], baru: true };
  }
  D.daftar.forEach(lengkapi);
  return D;
}
let tunda;
export function simpan(segera = false) {
  const cv = aktif(); if (cv) cv.diubah = Date.now();
  clearTimeout(tunda);
  const tulis = () => { try { localStorage.setItem(KUNCI, JSON.stringify(D)); return true; } catch { return false; } };
  if (segera) return tulis();
  tunda = setTimeout(() => { if (!tulis()) window.dispatchEvent(new CustomEvent('cv-penuh')); }, 300);
  return true;
}
if (typeof window !== 'undefined') window.addEventListener('pagehide', () => { if (D) try { localStorage.setItem(KUNCI, JSON.stringify(D)); } catch { /* penuh */ } });

export function tambahCV(cv) { lengkapi(cv); D.daftar.push(cv); D.aktif = cv.id; simpan(); return cv; }
export function pilihCV(id) { D.aktif = id; simpan(); }
export function hapusCV(id) {
  D.daftar = D.daftar.filter((c) => c.id !== id);
  if (!D.daftar.length) D.daftar.push(cvKosong());
  if (!D.daftar.some((c) => c.id === D.aktif)) D.aktif = D.daftar[0].id;
  simpan();
}
export function duplikat(cv, nama) {
  const c = JSON.parse(JSON.stringify(cv));
  c.id = uid(); c.nama = nama; c.dibuat = Date.now();
  return tambahCV(c);
}
export function imporCV(teks) {
  const o = JSON.parse(teks);
  const cv = o.aplikasi === 'bikin-cv' ? o.cv : o;
  if (!cv || typeof cv !== 'object' || !cv.pribadi) throw new Error('Berkas bukan CV dari Bikin CV');
  cv.id = uid();
  return tambahCV(cv);
}
export const eksporCV = (cv) => JSON.stringify({ aplikasi: 'bikin-cv', versi: 1, cv }, null, 1);

// Contoh CV fiktif untuk dicoba (nama & data rekaan)
export function contoh(bhs = 'id') {
  const cv = cvKosong(bhs === 'id' ? 'Contoh CV' : 'Sample CV');
  cv.desain.bahasa = bhs;
  const id = bhs === 'id';
  cv.pribadi = {
    nama: 'Rina Pratiwi', headline: id ? 'Digital Marketing Specialist' : 'Digital Marketing Specialist',
    email: 'rina.pratiwi@email.com', telepon: '+62 812-3456-7890', lokasi: id ? 'Bandung, Jawa Barat' : 'Bandung, Indonesia',
    linkedin: 'linkedin.com/in/rinapratiwi', situs: '', foto: '',
  };
  cv.ringkasan = id
    ? 'Digital marketer dengan 4 tahun pengalaman mengelola kampanye iklan berbayar, SEO, dan media sosial untuk brand ritel dan F&B. Terbiasa mengambil keputusan berbasis data (Google Analytics, Meta Ads Manager) dan berhasil menurunkan biaya akuisisi pelanggan hingga 32%. Mencari peran Senior Digital Marketing untuk mengembangkan pertumbuhan yang terukur.'
    : 'Digital marketer with 4 years of experience running paid ads, SEO and social media for retail and F&B brands. Data-driven (Google Analytics, Meta Ads Manager) and cut customer acquisition cost by up to 32%. Seeking a Senior Digital Marketing role to drive measurable growth.';
  cv.pengalaman = [
    { id: 'p1', posisi: 'Digital Marketing Specialist', perusahaan: 'PT Kopi Nusantara Jaya', lokasi: 'Bandung', mulai: '2022-03', selesai: '', sekarang: true,
      poin: id ? 'Mengelola anggaran iklan Rp150 juta/bulan di Meta dan Google Ads dengan ROAS rata-rata 4,2x\nMenurunkan biaya per akuisisi 32% dalam 6 bulan lewat uji A/B materi iklan dan audiens\nMembangun laporan mingguan di Looker Studio yang dipakai 3 tim untuk memantau penjualan online\nMemimpin peluncuran aplikasi loyalti yang meraih 45.000 pengguna dalam 3 bulan pertama'
        : 'Managed a monthly ad budget of IDR 150M across Meta and Google Ads with an average ROAS of 4.2x\nReduced cost per acquisition by 32% in 6 months through A/B testing of creatives and audiences\nBuilt weekly Looker Studio reports used by 3 teams to track online sales\nLed the launch of a loyalty app that reached 45,000 users in its first 3 months' },
    { id: 'p2', posisi: 'Social Media Officer', perusahaan: 'Toko Batik Sekar', lokasi: 'Yogyakarta', mulai: '2020-08', selesai: '2022-02', sekarang: false,
      poin: id ? 'Menaikkan pengikut Instagram dari 12 ribu menjadi 68 ribu dalam 18 bulan\nMenyusun kalender konten bulanan dan bekerja sama dengan 20+ kreator lokal\nMeningkatkan penjualan dari media sosial 2,5x lewat fitur belanja Instagram dan TikTok'
        : 'Grew Instagram followers from 12K to 68K in 18 months\nPlanned monthly content calendars and partnered with 20+ local creators\nIncreased social commerce sales 2.5x using Instagram and TikTok Shop' },
  ];
  cv.pendidikan = [
    { id: 'e1', institusi: id ? 'Universitas Gadjah Mada' : 'Universitas Gadjah Mada', gelar: id ? 'S1 Ilmu Komunikasi' : 'B.A. in Communication Science', lokasi: 'Yogyakarta', mulai: '2016', selesai: '2020', sekarang: false, nilai: '3,67 / 4,00', poin: id ? 'Skripsi: Pengaruh konten kreator terhadap keputusan pembelian generasi Z' : 'Thesis: The influence of content creators on Gen Z purchase decisions' },
  ];
  cv.keahlian = [
    { id: 'k1', grup: id ? 'Pemasaran digital' : 'Digital marketing', isi: 'Meta Ads, Google Ads, SEO, SEM, Email marketing, Copywriting' },
    { id: 'k2', grup: id ? 'Analitik & alat' : 'Analytics & tools', isi: 'Google Analytics 4, Looker Studio, Excel, Canva, Notion' },
    { id: 'k3', grup: id ? 'Nonteknis' : 'Soft skills', isi: id ? 'Kepemimpinan tim kecil, presentasi, negosiasi vendor' : 'Small team leadership, presenting, vendor negotiation' },
  ];
  cv.sertifikat = [
    { id: 's1', nama: 'Google Ads Search Certification', penerbit: 'Google', tanggal: '2023-05', kredensial: '' },
    { id: 's2', nama: 'Meta Certified Digital Marketing Associate', penerbit: 'Meta', tanggal: '2022-11', kredensial: '' },
  ];
  cv.organisasi = [
    { id: 'o1', peran: id ? 'Kepala Divisi Media' : 'Head of Media Division', nama: id ? 'Himpunan Mahasiswa Ilmu Komunikasi' : 'Communication Students Association', lokasi: 'Yogyakarta', mulai: '2018', selesai: '2019', sekarang: false, poin: id ? 'Memimpin 12 anggota dan mengelola publikasi 30+ acara kampus' : 'Led 12 members and managed publicity for 30+ campus events' },
  ];
  cv.bahasa = [
    { id: 'b1', nama: id ? 'Indonesia' : 'Indonesian', tingkat: 'asli' },
    { id: 'b2', nama: id ? 'Inggris' : 'English', tingkat: 'mahir' },
  ];
  return cv;
}
