// Tips & contoh kalimat (ditulis manual, tanpa AI). Contoh bisa disisipkan lalu diubah.
export const KATA_KERJA = {
  id: ['Memimpin', 'Mengelola', 'Meningkatkan', 'Menurunkan', 'Merancang', 'Membangun', 'Mengembangkan', 'Mengoptimalkan', 'Menyusun', 'Melatih', 'Menganalisis', 'Menyelesaikan', 'Menegosiasikan', 'Meluncurkan', 'Mengotomatiskan', 'Mengoordinasikan', 'Menghemat', 'Mencapai', 'Memperbaiki', 'Menyederhanakan'],
  en: ['Led', 'Managed', 'Increased', 'Reduced', 'Designed', 'Built', 'Developed', 'Optimized', 'Prepared', 'Trained', 'Analyzed', 'Resolved', 'Negotiated', 'Launched', 'Automated', 'Coordinated', 'Saved', 'Achieved', 'Improved', 'Streamlined'],
};

export const TIPS = {
  pribadi: {
    tips: [
      'Pakai nama lengkap seperti di KTP/ijazah.',
      'Headline = posisi yang dilamar atau keahlian utama, mis. "Staf Akuntansi" atau "Frontend Developer".',
      'Gunakan email yang profesional (nama.anda@…), hindari email lama yang lucu.',
      'Lokasi cukup kota dan provinsi, tidak perlu alamat lengkap.',
      'Foto: banyak perusahaan di Indonesia memintanya. Untuk lamaran ke luar negeri atau sistem ATS internasional, lebih aman tanpa foto.',
    ],
  },
  ringkasan: {
    tips: [
      '2–4 kalimat (sekitar 40–80 kata).',
      'Rumus: siapa kamu + berapa lama pengalaman + keahlian utama + 1 pencapaian terukur + posisi yang dicari.',
      'Sesuaikan dengan lowongan: pakai kata kunci yang muncul di iklan lowongan.',
      'Hindari kata klise tanpa bukti seperti "pekerja keras" atau "jujur".',
    ],
    contoh: {
      id: [
        'Staf administrasi dengan 3 tahun pengalaman mengelola dokumen, jadwal, dan pengadaan di perusahaan distribusi. Terbiasa dengan Excel tingkat lanjut dan SAP, serta berhasil memangkas waktu proses pembelian dari 5 menjadi 2 hari. Mencari posisi Admin Officer untuk mendukung operasional yang rapi dan cepat.',
        'Lulusan S1 Teknik Informatika dengan pengalaman magang 6 bulan sebagai web developer. Menguasai JavaScript, React, dan REST API, serta pernah membangun 3 aplikasi web untuk UMKM. Siap berkontribusi sebagai Junior Frontend Developer.',
        'Guru matematika SMP selama 5 tahun yang beralih ke bidang data. Telah menyelesaikan pelatihan analisis data (SQL, Python, Tableau) dan membuat 4 proyek portofolio. Terbiasa menjelaskan angka dengan sederhana kepada orang awam.',
      ],
      en: [
        'Administrative officer with 3 years of experience managing documents, schedules and procurement in a distribution company. Advanced in Excel and SAP, and cut purchasing lead time from 5 to 2 days. Seeking an Admin Officer role to support fast, well-organized operations.',
        'Computer Science graduate with a 6-month web developer internship. Skilled in JavaScript, React and REST APIs, and built 3 web apps for small businesses. Ready to contribute as a Junior Frontend Developer.',
      ],
    },
  },
  pengalaman: {
    tips: [
      'Urutkan dari yang terbaru.',
      '3–5 butir per pekerjaan. Satu baris di kotak = satu butir.',
      'Rumus butir: kata kerja aktif + apa yang dikerjakan + hasil terukur (angka, %, waktu, uang).',
      'Hindari "Bertanggung jawab atas…". Tulis apa yang kamu capai, bukan sekadar tugas.',
      'Fresh graduate? Masukkan magang, kerja paruh waktu, atau freelance.',
    ],
    contoh: {
      id: [
        'Meningkatkan penjualan wilayah 18% dalam 1 tahun dengan membuka 25 mitra toko baru',
        'Menyelesaikan rata-rata 120 tiket keluhan pelanggan per minggu dengan skor kepuasan 4,8/5',
        'Mengotomatiskan laporan harian dengan Excel (Power Query), menghemat 6 jam kerja per minggu',
        'Melatih 8 karyawan baru tentang SOP gudang sehingga kesalahan pengiriman turun 40%',
        'Merancang ulang alur pendaftaran aplikasi yang menaikkan konversi dari 21% menjadi 34%',
        'Mengelola stok 1.200 SKU dengan akurasi persediaan 99,2% pada audit tahunan',
        'Menyusun laporan keuangan bulanan untuk 3 cabang dan menutup buku 2 hari lebih cepat',
        'Menegosiasikan ulang kontrak 5 pemasok dan menghemat biaya Rp120 juta per tahun',
      ],
      en: [
        'Increased regional sales by 18% in one year by onboarding 25 new retail partners',
        'Resolved an average of 120 customer tickets per week with a 4.8/5 satisfaction score',
        'Automated daily reports in Excel (Power Query), saving 6 working hours per week',
        'Trained 8 new hires on warehouse SOPs, cutting shipping errors by 40%',
        'Redesigned the app sign-up flow, raising conversion from 21% to 34%',
        'Managed 1,200 SKUs with 99.2% inventory accuracy in the annual audit',
      ],
    },
  },
  pendidikan: {
    tips: [
      'Cantumkan pendidikan terakhir; SMA/SMK cukup bila belum kuliah.',
      'IPK ditulis bila ≥ 3,00 atau diminta lowongan.',
      'Fresh graduate: tambahkan judul skripsi, prestasi, atau mata kuliah yang relevan sebagai butir.',
    ],
    contoh: {
      id: ['Skripsi: Sistem rekomendasi produk berbasis collaborative filtering (nilai A)', 'Penerima beasiswa prestasi 4 semester berturut-turut', 'Juara 2 lomba business plan tingkat nasional 2023'],
      en: ['Thesis: Product recommendation system using collaborative filtering (grade A)', 'Merit scholarship recipient for 4 consecutive semesters', '2nd place, national business plan competition 2023'],
    },
  },
  keahlian: {
    tips: [
      'Kelompokkan, mis. "Teknis", "Perangkat lunak", "Bahasa pemrograman", "Nonteknis".',
      'Pisahkan dengan koma. ATS mencocokkan kata kunci ini dengan lowongan.',
      'Tulis nama alat persis seperti di lowongan (mis. "Microsoft Excel", "Google Analytics 4").',
      'Jangan pakai bar atau bintang tingkat keahlian: tidak terbaca ATS dan sulit dinilai.',
    ],
  },
  proyek: {
    tips: ['Cocok untuk fresh graduate, freelancer, atau peralihan karier.', 'Sebutkan peranmu, alat yang dipakai, dan hasilnya.', 'Tambahkan tautan portofolio/GitHub bila ada.'],
    contoh: {
      id: ['Membangun aplikasi kasir web untuk 3 UMKM dengan React dan Firebase', 'Menganalisis 50.000 data transaksi untuk menemukan pola pembelian musiman'],
      en: ['Built a web POS app for 3 small businesses with React and Firebase', 'Analyzed 50,000 transactions to identify seasonal buying patterns'],
    },
  },
  sertifikat: { tips: ['Prioritaskan sertifikat yang relevan dengan lowongan (BNSP, TOEFL/IELTS, Google, AWS, dll.).', 'Cantumkan penerbit dan bulan/tahun terbit.', 'ID kredensial membantu perekrut memverifikasi.'] },
  organisasi: {
    tips: ['Tulis peran dan dampaknya, bukan sekadar keanggotaan.', 'Kegiatan sukarela juga boleh dimasukkan di sini.'],
    contoh: {
      id: ['Memimpin 15 panitia dan mengelola acara seminar dengan 400 peserta', 'Menggalang dana Rp25 juta untuk program bantuan pendidikan'],
      en: ['Led a 15-person committee and ran a seminar with 400 attendees', 'Raised IDR 25M for an education aid program'],
    },
  },
  bahasa: { tips: ['Sertakan tingkat kemampuan yang jujur.', 'Bila punya skor (TOEFL 550, IELTS 6.5), tulis di nama bahasa, mis. "Inggris (IELTS 6.5)".'] },
};
