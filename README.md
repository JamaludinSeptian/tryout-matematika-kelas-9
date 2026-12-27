# Tryout Kelas 9 — Matematika, IPA, Bahasa Inggris & Bahasa Indonesia

Aplikasi web tryout penuh kelas 9 SMP model CBT (ujian komputer). Gratis, tanpa login, tanpa iklan.
Live: https://tryout-matematika-kelas-9.vercel.app

## Fitur

- **Pilih mata pelajaran** di layar awal: Matematika, IPA, Bahasa Inggris, atau Bahasa Indonesia — empat mapel ujian inti
- 40 soal pilihan ganda diacak dari bank soal (78 soal per mapel), urutan opsi ikut diacak
- **Soal bergambar**: diagram digambar pakai kode (SVG) — rangkaian listrik, grafik gerak, diagram gaya, tuas, gelombang, cermin/lensa, bangun datar/ruang, grafik fungsi, diagram statistika, sel, atom, rantai makanan, diagram persilangan
- **Soal bahasa berbasis teks panjang**: bacaan recount/narrative/descriptive/procedure, teks sastra, berita, teks fungsional (poster, label, pengumuman, jadwal, peta, alur) tampil di atas pertanyaan
- Timer 120 menit, waktu habis jawaban otomatis terkumpul
- Navigasi nomor soal: lompat ke nomor mana pun, tandai ragu-ragu, indikator sudah/belum dijawab
- Konfirmasi sebelum mengumpulkan (peringatan soal kosong / ragu-ragu)
- Hasil langsung: nilai skala 100, jumlah benar/salah/kosong, pembahasan tiap soal
- Riwayat nilai tersimpan di localStorage **terpisah per mapel** + grafik progres antar percobaan
- Kartu hasil gambar (PNG) untuk dibagikan ke WhatsApp: nama siswa (opsional, hanya tersimpan di perangkat), nama mapel, nilai, benar dari 40, tanggal, dan indikator persen per bab
- Nyaman di HP dan komputer

## Cara pakai

Buka halaman web-nya, pilih mata pelajaran, kerjakan 40 soal dalam 120 menit, lalu **Kumpulkan Jawaban**.

Untuk menjalankan lokal: buka `index.html` di browser, atau jalankan server statis apa pun di folder ini.

## Struktur

- `index.html` — halaman utama
- `css/style.css` — tampilan
- `js/app.js` — logika ujian (pilihan mapel, timer, navigasi, penilaian, kartu hasil)
- `js/diagram.js` — renderer diagram soal (SVG dari data soal)
- `js/soal-matematika.js` — bank soal Matematika (78 soal)
- `js/soal-ipa.js` — bank soal IPA (78 soal: Fisika, Biologi, Kimia dasar)
- `js/soal-inggris.js` — bank soal Bahasa Inggris (78 soal berbasis teks)
- `js/soal-indonesia.js` — bank soal Bahasa Indonesia (78 soal berbasis teks)

## Materi soal

Matematika: bilangan, aljabar, fungsi, geometri, bangun ruang, statistika, peluang, perbandingan, aritmetika sosial, barisan, persamaan kuadrat.

IPA: pengukuran & gerak, gaya & energi, tekanan & pesawat sederhana, gelombang & optik, listrik & magnet, sel & organ, sistem tubuh, pewarisan sifat & bioteknologi, ekosistem, materi & kimia dasar.

Bahasa Inggris: reading recount/narrative/descriptive/report, procedure, functional text, dialogue, grammar in context, vocabulary.

Bahasa Indonesia: teks sastra, berita & eksposisi, teks fungsional, ide pokok & simpulan, makna kata & ungkapan, kalimat efektif, ejaan & tanda baca, struktur teks.

Latihan mandiri untuk persiapan ujian — bukan ujian resmi.
