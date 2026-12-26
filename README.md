# Saji Rasa

Website catering, katalog menu, keranjang dan permintaan pesanan. Halaman `/admin` mengelola menu, foto, ketersediaan, arsip, permintaan pesanan, dan informasi usaha.

## Deploy di Hostinger

Gunakan preset **Next.js**, Node.js **22**, pengelola paket **npm**, build command `npm run build`, dan output directory `.next`. Next.js menghasilkan `.next/standalone/server.js` untuk menjalankan aplikasi. Biarkan kolom entry file mengikuti preset Next.js.

Untuk menyimpan hash, atur `ADMIN_PASSWORD_HASH` dengan format `scrypt-v1:<salt hex 16 byte>:<hasil hex 32 byte>` dari Node.js scrypt dengan parameter default. Gunakan `ADMIN_SESSION_SECRET` acak terpisah minimal 32 karakter. Jika hash dikonfigurasi, aplikasi mengabaikan `ADMIN_PASSWORD`. Perubahan hash atau kunci sesi membatalkan sesi lama.

Sebagai alternatif, di **Environment Variables**, isi `ADMIN_PASSWORD` dengan kata sandi acak yang unik dan panjangnya minimal 16 karakter. Setelah deploy, gunakan kata sandi itu di `/admin`. Jika variabel belum diisi, katalog tetap dapat dibuka dan akses pengelolaan tetap terkunci.

Hostinger menyimpan menu, pesanan, dan pengaturan di SQLite serta unggahan foto di direktori yang sama. Default-nya `~/.saji-rasa`. Kamu bisa mengatur `SAJI_DATA_DIR` dengan path absolut yang bisa ditulis aplikasi dan berada di luar `public_html` serta folder build agar data bertahan setelah redeploy. Backup direktori ini menggunakan prosedur backup SQLite yang sesuai. Deploy pertama memulai database sendiri dengan menu contoh. Data dan foto yang sebelumnya disimpan di ChatGPT Sites perlu dipindahkan secara terpisah jika ingin dipakai di Hostinger.

## Menjalankan lokal

Gunakan Node.js 22.13 atau lebih baru dan `npm install`. Jalankan `npm run dev` untuk preview, atau `npm run build` lalu `npm start` untuk menguji hasil produksi. Gunakan `SAJI_DATA_DIR` terpisah saat menguji. Pengujian domain bisa dijalankan dengan `node --experimental-strip-types --test tests/domain.test.ts`.

## ChatGPT Sites

Untuk target Cloudflare gunakan `npm run build:sites` saat menyiapkan paket Sites. `npm run dev:sites` menjalankan preview dengan autentikasi lokal starter, sedangkan `npm run start:sites` menjalankan hasil build Worker. Terapkan migrasi SQL di `drizzle/` ke binding D1 untuk preview lokal. Produksi di Sites menggunakan Sign in with ChatGPT dan `ADMIN_EMAIL`, dengan D1 untuk data dan R2 untuk unggahan.

`/api/orders` memeriksa harga dan ketersediaan dari database, minimum porsi, tanggal, kontak, dan idempotensi. Total tidak diambil dari harga yang dikirim browser. Permintaan belum merupakan pesanan final atau pembayaran.

## Mengaktifkan informasi usaha

Masuk `/admin`, ganti menu contoh dengan menu aktual, unggah foto, atur harga dan minimum porsi. Pada Pengaturan, isi WhatsApp bisnis dan area layanan. WhatsApp boleh kosong: permintaan tetap tersimpan di admin. Tidak ada pembayaran otomatis atau tarif pengiriman yang dikarang.

Palet: #214B38, #F7F1E6, #C76635. Font Nunito Sans dan Manrope berasal dari Google Fonts; lisensi ada dalam public/assets/fonts. Logo dipertahankan dari artwork brand terpilih melalui CSS mask. Foto awal merupakan ilustrasi AI dengan penanda pada katalog; prompt sumber tersimpan di imagegen-prompts.json.

Site baru tetap privat untuk pemilik. Akses pelanggan umum memerlukan perubahan audience yang diminta pemilik.
