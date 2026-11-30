# Arsitektur

Monorepo npm terdiri dari `frontend/` (Next.js App Router + TypeScript) dan `backend/` (Express + Prisma + SQLite). Frontend menggunakan `NEXT_PUBLIC_API_BASE_URL`; backend menyajikan REST API di prefix `/api`.

## Alur utama

1. Katalog publik mengambil reptil/perlengkapan dari Prisma dan menampilkan care sheet.
2. Checkout memerlukan sesi pengguna, alamat/catatan pengambilan, konfirmasi kesiapan habitat untuk pesanan satwa, dan persetujuan LAG untuk pengiriman satwa hidup. Satwa dan perlengkapan harus dipesan terpisah agar metode pengirimannya tidak tercampur.
3. API memvalidasi produk dan mengunci stok dalam transaksi Prisma. Reptil unik berstatus `RESERVED` selama durasi `RESERVATION_MINUTES`; perlengkapan dikurangi dari stok.
4. Job backend mengembalikan stok ketika reservasi kedaluwarsa. Pembatalan admin juga mengembalikan stok yang terkait.
5. Admin dapat mengonfirmasi pembayaran secara manual. Pesanan reptil yang lunas berubah menjadi `SOLD` dan menerbitkan sertifikat individual.

## Endpoint utama

- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`
- `GET /api/certificates/:number` (verifikasi catatan sertifikat publik)
- `GET /api/certificates/:number/pdf` (unduh sertifikat PDF EW Reptile House)
- `GET /api/reptiles`, `GET /api/reptiles/:slug`
- `GET /api/equipment`, `GET /api/care-guides`
- `POST /api/orders`, `GET /api/orders/mine`
- Admin: `POST/PATCH /api/reptiles`, `POST/PATCH /api/equipment`, `GET/PATCH /api/orders`, `POST/PATCH /api/care-guides`
- Catatan kesehatan internal: `GET/POST /api/reptiles/:id/care-records` (admin)

## Keamanan dan batas integrasi

Password di-hash bcrypt, token JWT ditandatangani dengan secret dari environment, endpoint login/register dibatasi laju permintaannya, dan aksi admin memerlukan role `ADMIN`. `backend/.env.example` hanya berisi nilai contoh; jangan commit file `.env`.

Belum ada gateway pembayaran/webhook, integrasi kurir, atau notifikasi pihak ketiga/Cloudinary. Jangan menandai pembayaran lunas sebelum dana benar-benar diterima. Otorisasi admin awal dibuat melalui seeder, bukan endpoint registrasi publik. Sertifikat PDF dibuat dari rekaman database dan bukan dokumen legal atau bukti izin satwa.
