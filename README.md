# Tryout Matematika Kelas 9

Aplikasi web tryout penuh Matematika kelas 9 SMP model CBT (ujian komputer). Gratis, tanpa login, tanpa iklan.

## Fitur

- 40 soal pilihan ganda diacak dari bank soal (78 soal), urutan opsi ikut diacak
- Timer 120 menit, waktu habis jawaban otomatis terkumpul
- Navigasi nomor soal: lompat ke nomor mana pun, tandai ragu-ragu, indikator sudah/belum dijawab
- Konfirmasi sebelum mengumpulkan (peringatan soal kosong / ragu-ragu)
- Hasil langsung: nilai skala 100, jumlah benar/salah/kosong, pembahasan tiap soal
- Riwayat nilai tersimpan di localStorage + grafik progres antar percobaan
- Kartu hasil gambar (PNG) untuk dibagikan ke WhatsApp: nama siswa (opsional, hanya tersimpan di perangkat), nilai, benar dari 40, tanggal, dan indikator persen per bab
- Nyaman di HP dan komputer

## Cara pakai

Buka halaman web-nya, klik **Mulai Tryout**, kerjakan 40 soal dalam 120 menit, lalu **Kumpulkan Jawaban**.

Untuk menjalankan lokal: buka `index.html` di browser, atau jalankan server statis apa pun di folder ini.

## Struktur

- `index.html` — halaman utama
- `css/style.css` — tampilan
- `js/app.js` — logika ujian (timer, navigasi, penilaian)
- `js/soal-matematika.js` — bank soal per mata pelajaran (siap ditambah mapel lain)

## Materi soal

Bilangan, aljabar, persamaan & pertidaksamaan, fungsi dan koordinat, geometri, bangun ruang, statistika, peluang, perbandingan, aritmetika sosial, barisan, persamaan kuadrat.

Latihan mandiri untuk persiapan ujian — bukan ujian resmi.
