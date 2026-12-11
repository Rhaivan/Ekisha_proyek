# Ekisha — Stasiun Belajar Bahasa Jepang

Aplikasi pembelajaran Bahasa Jepang berbahasa Indonesia dengan konsep visual stasiun kereta Jepang. Proyek ini adalah prototipe frontend: akun, progres, pengaturan, dan perubahan admin disimpan di browser melalui localStorage.

## Kebutuhan

- Node.js 20 LTS atau lebih baru
- npm
- Browser modern dengan dukungan Web Crypto untuk pembuatan akun

## Instalasi dan menjalankan

```bash
npm install
npm run dev
```

Vite menampilkan alamat lokal di terminal (biasanya http://localhost:5173). Untuk membuat bundle produksi dan melihat pratinjau lokal:

```bash
npm run build
npm run preview
```

## Akun admin demo

- Email: `admin@ekisha.local`
- Kata sandi: `EkishaDemo2026!`

Akun demo dibuat secara lokal saat pertama kali kredensial tersebut dicoba pada halaman masuk. Pendaftaran biasa hanya membuat role pelajar. Kredensial demo bersifat publik dan hanya untuk prototipe lokal; jangan gunakan pada situs produksi. Role dan data localStorage dapat diubah dari DevTools, jadi proteksi frontend bukan batas keamanan.

## Fitur

- Landing stasiun, login/registrasi, onboarding dengan placement test lima topik, dashboard progres.
- Daftar/detail materi, profil dan pengaturan, flashcard, mnemonic kana, latihan kanvas, permainan, percakapan, catatan kesalahan.
- Dashboard admin untuk akun lokal, materi, soal, gamifikasi, pengaturan, laporan, dan log.
- Route halaman dimuat secara lazy; tema malam mengikuti pilihan yang tersimpan.

## Menambah atau mengubah materi

Untuk mengubah headline landing, gunakan tanda `|` sebagai pemisah baris judul, misalnya `Naik satu jalur.|Buka dunia baru.`.

Data awal dan struktur berkas ada di `src/data`:

- `materials.json`: tiket materi yang dirender di daftar materi. Setiap item memakai `id`, `level`, `type`, `code`, `title`, `japanese`, `route`, `duration`, `description`; detail dapat menambahkan `characters`, `words`, `grammar`, `example`.
- `hiragana.json` dan `katakana.json`: kelompok kana, bacaan, mnemonic, dan contoh/pola khusus.
- `kanji-n5.json`: bacaan onyomi/kunyomi, makna, contoh kata, goresan, dan radikal.
- `kosakata.json`: tujuh tema. Entri berisi `word`, `furigana`, `romaji`, `meaning`, dan `example`.
- `tata-bahasa.json`: pokok tata bahasa, pola, contoh, dan kesalahan umum.
- `skenario-percakapan.json`: `scenarios[]` berisi `start` dan `nodes`; setiap pilihan harus menunjuk ke key node yang ada melalui `next`.
- `kuis.json`: `sets[]` berisi `questions[]`; `answer` adalah indeks opsi benar mulai dari nol.

Katalog belajar menggabungkan tiket dari `materials.json` dengan korpus kana, kanji, kosakata, dan tata bahasa melalui adapter yang dimuat saat halaman materi dibuka. Daftar kosakata dan kanji memakai tombol muat bertahap agar halaman detail tidak merender seluruh koleksi sekaligus. Skenario dan bank soal sudah memakai file JSON sebagai seed. Indeks tiket korpus ikut menjadi data materi yang dapat diurutkan, diubah metadatanya, atau dihapus dari dashboard admin. Perubahan admin disimpan di localStorage dan tidak menulis balik ke file JSON. Isi setiap entri kamus/korpus tetap bersumber dari berkas JSON dan belum dapat diedit satu per satu melalui admin.

## Penyimpanan dan batas prototipe

- `ekisha-app-state`: state belajar, materi, skenario, soal, pengaturan situs, dan konfigurasi admin.
- `ekisha-local-users`: akun dan hash kata sandi lokal.
- `ekisha-theme-mode`: tema terang/kereta malam.

Menghapus data situs pada browser menghapus akun demo, akun lokal, progres, serta perubahan admin. Tidak ada sinkronisasi antarperangkat, pemulihan kata sandi, validasi server, atau pengamanan otorisasi produksi.

## Langkah berikutnya

1. **Backend dan keamanan:** buat API autentikasi dengan sesi/token aman, otorisasi server untuk admin, basis data relasional, validasi input, rate limiting, dan migrasi skema. Pindahkan akun/progres serta perubahan admin keluar dari localStorage.
2. **Integrasi konten:** perluas CRUD admin agar dapat menyunting entri kamus individual, serta tambah pencarian dan filter untuk korpus besar. Validasi impor JSON/CSV sebelum menyimpan.
3. **Deploy:** jalankan build produksi, atur environment variable di hosting, gunakan HTTPS, CDN untuk aset, fallback SPA untuk React Router, backup database, serta staging sebelum rilis.
4. **Kualitas:** tambahkan pengujian alur auth, kuis, progres, CRUD admin, akses keyboard/screen reader, dan cek visual pada ukuran mobile.

## Lisensi dan sumber

Konten contoh disusun untuk pembelajaran pemula. Materi bahasa mengikuti pola pembelajaran praktis pemula; lihat juga materi resmi [Japan Foundation IRODORI](https://www.irodori.jpf.go.jp/en/).
