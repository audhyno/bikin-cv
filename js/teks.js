// Teks yang tercetak di CV, dalam Bahasa Indonesia dan Inggris.
export const SEKSI = ['ringkasan', 'pengalaman', 'pendidikan', 'keahlian', 'proyek', 'sertifikat', 'organisasi', 'bahasa'];
export const JUDUL = {
  id: { ringkasan: 'Ringkasan', pengalaman: 'Pengalaman Kerja', pendidikan: 'Pendidikan', keahlian: 'Keahlian', proyek: 'Proyek', sertifikat: 'Sertifikasi & Pelatihan', organisasi: 'Organisasi & Kegiatan', bahasa: 'Bahasa', kontak: 'Kontak' },
  en: { ringkasan: 'Summary', pengalaman: 'Work Experience', pendidikan: 'Education', keahlian: 'Skills', proyek: 'Projects', sertifikat: 'Certifications & Training', organisasi: 'Organizations & Activities', bahasa: 'Languages', kontak: 'Contact' },
};
export const BULAN = {
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};
export const SEKARANG = { id: 'Sekarang', en: 'Present' };
export const TINGKAT = {
  id: { asli: 'Penutur asli', fasih: 'Fasih', mahir: 'Mahir', menengah: 'Menengah', dasar: 'Dasar' },
  en: { asli: 'Native', fasih: 'Fluent', mahir: 'Proficient', menengah: 'Intermediate', dasar: 'Basic' },
};
export const LABEL = {
  id: { ipk: 'IPK', email: 'Email', telepon: 'Telepon', lokasi: 'Lokasi', linkedin: 'LinkedIn', situs: 'Situs', kredensial: 'ID kredensial' },
  en: { ipk: 'GPA', email: 'Email', telepon: 'Phone', lokasi: 'Location', linkedin: 'LinkedIn', situs: 'Website', kredensial: 'Credential ID' },
};

// "2023-04" → "Apr 2023", "2023" → "2023"
export function tgl(s, bhs) {
  if (!s) return '';
  const [y, m] = String(s).split('-');
  return m ? `${BULAN[bhs][Number(m) - 1]} ${y}` : y;
}
export function periode(mulai, selesai, sekarang, bhs) {
  const a = tgl(mulai, bhs), b = sekarang ? SEKARANG[bhs] : tgl(selesai, bhs);
  if (a && b) return a === b ? a : `${a} – ${b}`;
  return a || b;
}
