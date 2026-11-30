# Saji Rasa

Website catering, katalog menu, keranjang dan permintaan pesanan. Halaman `/admin` mengelola menu, foto, ketersediaan, arsip, permintaan pesanan, dan informasi usaha.

## Menjalankan lokal

Gunakan Node.js 22.13 atau lebih baru. Jalankan installer dan build melalui helper Sites, lalu terapkan migrasi D1 lokal sesuai README starter. `npm run dev` membuka preview di localhost. `npm start` menjalankan Worker hasil build.

Pengujian: `node --experimental-strip-types --test tests/domain.test.ts` dan `npx tsc --noEmit`.

## Akses admin

Produksi menggunakan identitas terverifikasi dari Sign in with ChatGPT. Server membatasi admin sesuai `ADMIN_EMAIL` di pengaturan runtime Sites. Tidak ada kata sandi admin atau token di kode browser. Preview lokal memakai simulasi autentikasi starter. `.dev.vars` tidak disertakan di Git.

## Data

D1 (`DB`) menyimpan menu, pengaturan, serta permintaan pesanan. R2 (`BUCKET`) menyimpan unggahan foto. Seed menu contoh berjalan sekali di luar migrasi. Arsip tidak menghapus menu secara permanen. Rincian pesanan menyimpan snapshot nama dan harga agar tetap utuh ketika katalog berubah.

`/api/orders` memeriksa harga dan ketersediaan dari database, minimum porsi, tanggal, kontak, dan idempotensi. Total tidak diambil dari harga yang dikirim browser. Permintaan belum merupakan pesanan final atau pembayaran.

## Mengaktifkan informasi usaha

Masuk `/admin`, ganti menu contoh dengan menu aktual, unggah foto, atur harga dan minimum porsi. Pada Pengaturan, isi WhatsApp bisnis dan area layanan. WhatsApp boleh kosong: permintaan tetap tersimpan di admin. Tidak ada pembayaran otomatis atau tarif pengiriman yang dikarang.

Palet: #214B38, #F7F1E6, #C76635. Font Nunito Sans dan Manrope berasal dari Google Fonts; lisensi ada dalam public/assets/fonts. Logo dipertahankan dari artwork brand terpilih melalui CSS mask. Foto awal merupakan ilustrasi AI dengan penanda pada katalog; prompt sumber tersimpan di imagegen-prompts.json.

Site baru tetap privat untuk pemilik. Akses pelanggan umum memerlukan perubahan audience yang diminta pemilik.
