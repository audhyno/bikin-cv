# Bikin CV

Pembuat CV gratis yang **ramah ATS**. Isi data, pilih template, lalu unduh PDF berisi **teks asli** (bukan gambar), jadi bisa dibaca sistem rekrutmen dan portal lowongan.

Tanpa akun dan tanpa server. Semua data tersimpan di perangkatmu sendiri (localStorage).

## Fitur

**Isi CV**
- Bagian lengkap: data diri (dengan foto opsional), ringkasan, pengalaman kerja, pendidikan, keahlian, proyek, sertifikasi & pelatihan, organisasi, bahasa.
- Tiap entri bisa diurutkan, diduplikat, disembunyikan sementara, atau dihapus (bisa diurungkan).
- Pilihan bulan & tahun, plus opsi "masih bekerja / masih berjalan".
- Tips di tiap bagian, **contoh kalimat** siap pakai, dan daftar kata kerja pembuka. Tidak ada AI: kamu menulis sendiri, aplikasi membantu dengan pola yang terbukti.
- Potong & atur foto langsung di browser (disimpan kecil, ±30 KB).

**Desain**
- 5 template: **ATS Klasik**, **ATS Modern**, **Profesional** (ketiganya satu kolom dan aman untuk ATS), **Dua Kolom**, dan **Kreatif**.
- 8 warna aksen + warna bebas, 5 jenis huruf (Lato, Carlito, PT Serif, Fira Sans, Poppins).
- Atur ukuran huruf & jarak baris, tombol **Pas 1 halaman** otomatis.
- Kertas A4 atau Letter.
- Judul bagian **Indonesia / English** (bulan, "Sekarang/Present", tingkat bahasa ikut berganti).
- Urutkan, ganti nama, atau sembunyikan bagian.

**Periksa**
- Skor kelengkapan dan saran: email & telepon, panjang ringkasan, butir pencapaian, hasil terukur (angka), kata kerja lemah, kata "saya", butir terlalu panjang, jumlah halaman, template ATS, dan lainnya. Tombol **Perbaiki** langsung membuka bagian terkait.

**Lainnya**
- Pratinjau langsung, sama persis dengan PDF (huruf dan pengukuran teks yang sama).
- PDF: huruf tertanam (subset), tautan email/telepon/LinkedIn bisa diklik, metadata judul & kata kunci terisi.
- Banyak CV sekaligus: buat dari nol, dari contoh (ID/EN), duplikat per lowongan, ekspor/impor `.json`.
- Tersimpan otomatis, tema terang/gelap, bisa dipasang sebagai aplikasi (PWA) dan dipakai offline.

## Menjalankan

Situs statis tanpa proses build. Jalankan server lokal apa saja dari folder ini:

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Sebelum commit/deploy, perbarui versi cache service worker:

```bash
node alat/versi-sw.mjs
```

## Struktur

```
index.html, css/app.css     tampilan editor
js/app.js                   editor (isi, desain, periksa, pratinjau, menu CV)
js/data.js                  penyimpanan banyak CV + contoh CV fiktif
js/tata.js                  mesin tata letak 5 template (satuan pt)
js/svg.js, js/pdf.js        gambar pratinjau (SVG) dan PDF (pdf-lib)
js/font.js                  pembaca metrik TTF untuk ukur lebar teks
js/periksa.js, js/tips.js   pemeriksa CV, tips, dan contoh kalimat
font/                       huruf CV (subset Latin) + Plus Jakarta Sans untuk UI
vendor/                     pdf-lib & @pdf-lib/fontkit (dimuat saat unduh PDF)
```

## Privasi

Tidak ada analitik, tidak ada permintaan ke server pihak ketiga. Data CV dan foto hanya ada di browser kamu. Hapus data situs di browser = CV ikut terhapus, jadi simpan cadangan lewat **CV saya → Ekspor .json**.

## Lisensi pihak ketiga

- [pdf-lib](https://github.com/Hopding/pdf-lib) dan [@pdf-lib/fontkit](https://github.com/Hopding/fontkit): MIT (lihat `vendor/LICENSE-*.txt`).
- Huruf Lato, Carlito, PT Serif, Fira Sans, Poppins, Plus Jakarta Sans: SIL Open Font License 1.1 (lihat `font/OFL-*.txt`).

Contoh CV di aplikasi memakai nama dan data rekaan.
