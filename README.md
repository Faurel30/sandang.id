<p align="center">
  <img src="public/images/logo-sandang.jpg" alt="Logo Sandang.id" width="220" />
</p>

# Sandang.id

**Sandang.id** adalah aplikasi mini e-commerce pakaian lokal Indonesia bernuansa coklat hangat (kopi, kayu, batik soga, dan kulit) dengan tampilan editorial. Proyek ini dibangun sebagai portofolio full-stack Laravel + React (Inertia.js) dengan alur belanja lengkap mulai dari katalog produk, keranjang, checkout, pembayaran Midtrans Snap, invoice PDF, hingga panel admin.

## Status Pengembangan

- **Web Pembeli / Customer Storefront (Branch `main`): Selesai Full-Stack**
  - Sistem warna dan tipografi terpusat (`cream`, `sand`, `caramel`, `soga`, `espresso`, `Cormorant Garamond`, `Plus Jakarta Sans`).
  - Seluruh halaman pembeli terhubung ke **Neon PostgreSQL**: Beranda, Katalog (pencarian, filter kategori, rentang harga, sort, pagination), Detail Produk (galeri, pemilih ukuran, stok real-time, accordion), Keranjang, Checkout (validasi alamat + 6 pilihan metode pembayaran), Riwayat & Detail Pesanan (countdown 30 menit + auto-cancel + sinkronisasi Midtrans), Invoice PDF (`barryvdh/laravel-dompdf`), Profil, serta Login & Register.
  - Feature test Pest untuk checkout, Midtrans webhook (signature & restock), dan akses Invoice PDF.
- **Web Admin (Dipisah ke Folder & Branch Terpisah):**
  - Panel Admin (`Dashboard`, `Kategori`, `Produk`, `Pesanan`) akan dikerjakan pada folder dan branch tersendiri dengan berbagi database **Neon PostgreSQL** yang sama agar pemisahan tanggung jawab antara aplikasi pembeli dan aplikasi admin tetap bersih.

---

## Tech Stack

| Layer | Teknologi |
|---|---|
| Backend | Laravel 12, PHP 8.2+ |
| Frontend | React 18, Inertia.js, Vite |
| Styling | Tailwind CSS v3, `@tailwindcss/forms` |
| Animasi & Ikon | Framer Motion, Heroicons (`@heroicons/react`) |
| Autentikasi | Laravel Breeze (stack React/Inertia) |
| Database | SQLite (pengembangan lokal) / PostgreSQL Supabase (produksi) |
| Pembayaran *(Fase Backend)* | Midtrans Snap (Sandbox) + Webhook |
| Invoice *(Fase Backend)* | `barryvdh/laravel-dompdf` |
| Storage Gambar *(Fase Backend)* | Supabase Storage (S3-compatible) |
| Testing | Pest |

---

## Flow Kerja Program (Arsitektur)

Aplikasi ini menggunakan arsitektur **monolit modern berbasis Inertia.js**:

```text
Browser (React + Tailwind + Framer Motion)
        │
        │  Inertia Link / Form Request (tanpa full page reload)
        ▼
Laravel Router (routes/web.php)
        │
        ▼
Middleware & Controller (Auth, Validasi, Policy/Role)
        │
        ├──► Eloquent Models & Database (SQLite / PostgreSQL Supabase)
        ├──► Midtrans Snap API & Webhook Verifikasi Signature
        ├──► Supabase Storage (Upload Gambar Produk)
        └──► DomPDF (Generate Invoice PDF untuk pesanan paid)
        │
        ▼
Inertia::render('NamaHalaman', $props) ──► Render Komponen React di resources/js/Pages/
```

Keuntungan arsitektur ini:
1. Routing, autentikasi session, proteksi CSRF, dan validasi tetap dikelola penuh oleh Laravel tanpa perlu membangun REST API terpisah.
2. Perpindahan halaman terasa halus seperti SPA menggunakan `<Link prefetch>`, progress bar Inertia, dan transisi halaman Framer Motion (dengan dukungan `prefers-reduced-motion`).
3. Seluruh token desain (warna, font, bayangan, transisi) dikunci di `tailwind.config.js` dan `resources/css/app.css` agar konsisten di sisi pembeli maupun admin.

---

## Flow User

### 1. Guest (Pengunjung)
1. Membuka **Beranda** (`/`) untuk melihat koleksi unggulan, kategori, dan produk terbaru.
2. Mencari atau menyaring produk di **Katalog** (`/katalog`) berdasarkan kata kunci, kategori, rentang harga, dan urutan.
3. Membuka **Detail Produk** (`/produk/{slug}`) untuk melihat foto, deskripsi, panduan perawatan, serta ketersediaan stok tiap ukuran (`S`, `M`, `L`, `XL`).
4. Mendaftar akun di `/register` atau masuk di `/login` untuk mulai bertransaksi.

### 2. Customer (Pembeli)
1. Memilih ukuran dan jumlah di **Detail Produk**, lalu menambahkan ke **Keranjang** (`/keranjang`).
2. Mengatur jumlah atau menghapus item di **Keranjang** dengan ringkasan subtotal + ongkir flat Rp15.000.
3. Mengisi alamat pengiriman di **Checkout** (`/checkout`), lalu membuat pesanan dan membayar lewat **Midtrans Snap**.
4. Memantau status pesanan (`pending` -> `paid` -> `shipped` -> `done`) dan nomor resi di **Riwayat Pesanan** (`/pesanan`) serta **Detail Pesanan** (`/pesanan/{orderNumber}`).
5. Mengunduh **Invoice PDF** setelah pesanan berstatus `paid`.

### 3. Admin (Pengelola Toko)
1. Memantau ringkasan omzet, total pesanan, pesanan yang perlu dikirim, dan daftar pesanan terbaru di **Dashboard Admin** (`/admin`).
2. Menambah dan menghapus kategori di **Kelola Kategori** (`/admin/kategori`).
3. Mengelola katalog pakaian, harga, dan stok varian di **Kelola Produk** (`/admin/produk`).
4. Memperbarui status pesanan (`paid` -> `shipped` -> `done`) serta menginput nomor resi di **Kelola Pesanan** (`/admin/pesanan`).

---

## Menjalankan Proyek Secara Lokal

### Prasyarat
- PHP 8.2+ (dengan ekstensi `zip`, `pdo_sqlite`, `mbstring`, `fileinfo`, `gd`; tambahkan `pdo_pgsql` saat menggunakan Supabase)
- Composer
- Node.js 18+ & npm

### Langkah Instalasi
```powershell
git clone https://github.com/Faurel30/sandang.id.git
cd sandang.id

composer install
npm install

copy .env.example .env
php artisan key:generate
php artisan migrate
```

### Menjalankan Development Server
Buka dua terminal di folder proyek:
```powershell
# Terminal 1: Backend Laravel
php artisan serve

# Terminal 2: Frontend Vite
npm run dev
```
Lalu buka `http://127.0.0.1:8000` di browser.

Untuk build produksi frontend:
```powershell
npm run build
```
