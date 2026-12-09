# PRD – Sandang.id (E-Commerce Mini Fashion)

## 1. Ringkasan
Toko online fashion single-vendor untuk portofolio kerja. Customer dapat belanja dan membayar via Midtrans, admin mengelola produk dan pesanan.

**Target waktu:** 1–2 minggu.

## 2. Tujuan
- Menunjukkan kemampuan Laravel full-stack: auth, relasi DB, payment gateway, PDF, deploy.
- Demo live yang bisa dibuka recruiter.

**Non-goals:** multi-vendor, RajaOngkir, review, wishlist, voucher, laporan ekspor, notifikasi email.

## 3. Tech Stack
| Layer | Pilihan |
|---|---|
| Backend | Laravel 12, PHP 8.2+ |
| Frontend | React.js + Tailwind CSS (via Inertia.js + Vite) |
| Auth | Laravel Breeze (stack React/Inertia) |
| Animasi & UX | Framer Motion, lazy loading, skeleton |
| Role | kolom `role` (admin/customer) atau Spatie Permission |
| Database | PostgreSQL (Supabase) |
| Pembayaran | Midtrans Snap (sandbox) |
| Invoice | barryvdh/laravel-dompdf |
| Storage gambar | Supabase Storage (S3-compatible) |
| Deploy | Vercel |

> [!WARNING]
> Vercel tidak mendukung PHP secara native. Perlu runtime komunitas `vercel-php`. Konsekuensi:
> - Filesystem read-only → `SESSION_DRIVER=cookie`/`database`, `CACHE_DRIVER=array`/`database`, `LOG_CHANNEL=stderr`.
> - Upload gambar wajib ke Supabase Storage (bukan `storage/`).
> - Gunakan koneksi Supabase **pooler** (port 6543) karena serverless.
> - Tidak ada queue worker/scheduler → proses sinkron.
> - Alternatif lebih mulus jika bermasalah: Railway/Render/Fly.io.

## 4. User Role
- **Guest:** lihat katalog dan detail produk.
- **Customer:** keranjang, checkout, bayar, riwayat pesanan, unduh invoice.
- **Admin:** kelola produk, kategori, pesanan.

## 5. Fitur (MVP)
### Customer
1. Register/login/logout, edit profil.
2. Katalog produk: pagination, pencarian, filter kategori dan rentang harga, sort.
3. Detail produk: gambar, deskripsi, varian ukuran dan stok.
4. Keranjang: tambah, ubah qty, hapus; validasi stok.
5. Checkout: alamat pengiriman, ongkir flat rate, ringkasan.
6. Pembayaran Midtrans Snap + webhook notifikasi.
7. Riwayat dan detail pesanan, status.
8. Invoice PDF (hanya pesanan paid).

### Admin
1. Dashboard: total omzet, jumlah pesanan, pesanan terbaru.
2. CRUD kategori.
3. CRUD produk (multi gambar, varian ukuran/stok).
4. Daftar pesanan, filter status, ubah status (paid → shipped → done), input nomor resi opsional.

## 6. Aturan Bisnis
- Ongkir flat rate (mis. Rp15.000, konfigurasi di `.env`/config).
- Status: `pending` → `paid` → `shipped` → `done`; `cancelled`/`expired` bila pembayaran gagal.
- Stok dikurangi saat pembayaran sukses (atau saat order dibuat dan dikembalikan bila expired).
- Harga di order disimpan sebagai snapshot di `order_items`.

## 7. Skema Database
- `users` (id, name, email, password, role, phone)
- `addresses` (id, user_id, recipient, phone, address, city, province, postal_code)
- `categories` (id, name, slug)
- `products` (id, category_id, name, slug, description, price, is_active)
- `product_images` (id, product_id, path, is_primary)
- `product_variants` (id, product_id, size, stock)
- `carts` (id, user_id) · `cart_items` (id, cart_id, product_variant_id, qty)
- `orders` (id, order_number, user_id, address snapshot, subtotal, shipping_cost, total, status, snap_token, tracking_number)
- `order_items` (id, order_id, product_variant_id, product_name, size, price, qty)
- `payments` (id, order_id, midtrans_order_id, payment_type, status, raw_response, paid_at)

## 8. Halaman
Beranda, Katalog, Detail Produk, Keranjang, Checkout, Pembayaran/Status, Riwayat Pesanan, Detail Pesanan, Profil, Login/Register, Admin (Dashboard, Produk, Kategori, Pesanan).

## 9. Non-Functional
- Responsif (mobile-first), tampilan modern fashion dengan nuansa coklat (lihat `design.md`).
- **Website harus smooth:**
  - Navigasi antarhalaman tanpa full reload (Inertia SPA-like) dengan transisi halus.
  - Animasi/transisi 60fps (hanya `transform`/`opacity`), hormati `prefers-reduced-motion`.
  - Skeleton/loading state, tombol disable saat submit, optimistic update pada keranjang.
  - Gambar WebP, `loading="lazy"`, ukuran `width/height` tetap agar tidak layout shift.
  - Code splitting per halaman (`React.lazy`/Inertia page resolve), prefetch link penting.
  - Target Lighthouse Performance ≥ 85 di mobile (LCP < 2,5 dtk, CLS < 0,1).
- Validasi form, proteksi CSRF, policy/middleware untuk admin.
- Verifikasi signature webhook Midtrans.
- Seeder: admin, kategori, ±20 produk demo.
- Feature test untuk alur checkout dan webhook (Pest).

## 10. Timeline (2 minggu)
| Hari | Target |
|---|---|
| 1–2 | Setup, Breeze React/Inertia, Tailwind theme, koneksi Supabase, migration, seeder, role |
| 3–4 | Admin: kategori dan produk (upload ke Supabase) |
| 5–6 | Katalog, detail, keranjang |
| 7–8 | Checkout, alamat, order |
| 9–10 | Midtrans Snap + webhook, status |
| 11 | Invoice PDF, dashboard admin |
| 12–13 | Deploy Vercel, perbaikan, testing |
| 14 | Polish UI, README, screenshot, demo akun |

## 11. Kriteria Sukses
- Customer dapat menyelesaikan order dan bayar via Midtrans sandbox.
- Status order berubah otomatis lewat webhook.
- Admin dapat mengelola produk dan pesanan.
- Aplikasi live di Vercel dengan data Supabase.
- README berisi setup, akun demo, dan screenshot.

## 12. Risiko
| Risiko | Mitigasi |
|---|---|
| PHP di Vercel tidak stabil | Siapkan fallback Railway/Render |
| Webhook Midtrans tidak terjangkau saat lokal | Gunakan ngrok/tunnel |
| Timeline ketat (React menambah kerja frontend) | Pegang scope MVP, pakai komponen reusable, tunda fitur tambahan |
| Build Vite di Vercel | Commit `public/build` atau jalankan `npm run build` di build command |
