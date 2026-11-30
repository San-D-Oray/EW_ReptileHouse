# EW Reptile House

Monorepo e-commerce reptil yang dibangun dengan Next.js App Router, Express, Prisma, dan SQLite. Antarmuka berbahasa Indonesia, responsif, dan berfokus pada informasi perawatan serta perdagangan yang bertanggung jawab.

## Prasyarat

- Node.js 20 atau lebih baru
- npm 10 atau lebih baru

## Menyiapkan proyek di Windows PowerShell

Jalankan perintah dari folder root proyek:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
```

Jalankan backend dan frontend pada dua terminal:

```powershell
npm run dev:api
```

```powershell
npm run dev:web
```

Frontend: `http://localhost:3000`  
API health: `http://localhost:4000/api/health`

### Akun admin pertama

Untuk bootstrap akun admin, isi environment sebelum menjalankan seeder (bisa dijalankan kembali setelah seed data; jangan simpan kredensial di repository):

```powershell
$env:ADMIN_EMAIL = "admin@contoh.id"
$env:ADMIN_PASSWORD = "gunakan-kata-sandi-unik-minimal-12-karakter"
npm run db:seed
Remove-Item Env:ADMIN_EMAIL
Remove-Item Env:ADMIN_PASSWORD
```

Seeder membuat admin hanya jika email belum dipakai. Akun pelanggan yang sudah ada tidak otomatis dinaikkan menjadi admin. Pastikan `JWT_SECRET` di `backend\.env` diganti dengan nilai acak minimal 32 karakter.

## Fitur yang tersedia

- Beranda, katalog reptil dengan filter, halaman detail, care sheet, keranjang, dan checkout.
- Katalog perlengkapan serta reservasi kuantitas stok.
- Registrasi/login, riwayat akun dan pesanan, serta sertifikat digital PDF per individu yang dapat diverifikasi.
- Admin: tambah individu, ubah ketersediaan, ubah stok perlengkapan, kelola pesanan, serta tulis/publikasikan care guide.
- Reservasi transaksional dengan masa berlaku 2 jam; stok reptil hanya satu per individu dan stok perlengkapan dikurangi saat reservasi.
- Checkout satwa hidup dan perlengkapan dipisahkan agar jalur pengiriman serta persetujuan LAG tidak tercampur; stok yang tersisa tetap berada di keranjang.
- Catatan perawatan internal dibatasi untuk admin dan tidak dikirim pada respons katalog publik.

## Integrasi yang belum aktif

Checkout membuat reservasi, bukan pembayaran. Untuk sekarang admin mengonfirmasi pembayaran secara manual setelah menerima pembayaran sungguhan; setelah pesanan reptil ditandai lunas, sertifikat PDF dibuat dari catatan database. Payment gateway/webhook, tarif dan validasi rute kurir satwa, notifikasi WhatsApp/email, serta unggah media Cloudinary belum dikonfigurasi. Jangan mengirim pembayaran sebelum admin memberikan instruksi resmi.

Sertifikat PDF merupakan rekaman internal EW Reptile House, bukan dokumen izin atau pengganti sertifikasi dari otoritas. Detail individu dan status captive-bred harus diverifikasi sebelum diterbitkan.

Data hewan dan panduan pada seeder adalah contoh untuk pengembangan, bukan klaim kondisi/asal-usul hewan sungguhan. Ganti dengan data tervalidasi. Periksa regulasi satwa, kesejahteraan hewan, dan ketentuan pengiriman sebelum operasional.

## Perintah pengembangan

- `npm run db:studio` — buka Prisma Studio untuk inspeksi database lokal.
- `npm run build` — build frontend.
- `npm run lint --workspace frontend` — lint frontend.
