# Sandang.id Admin Panel

Branch khusus untuk aplikasi Web Admin **Sandang.id** (Dashboard, Kelola Kategori, Kelola Produk, dan Kelola Pesanan) yang terhubung ke database **Neon PostgreSQL** bersama dengan Customer Storefront (`main`).

## Fitur Utama

- **Autentikasi Khusus Admin**: Login di `/login` hanya menerima akun dengan `role = admin` (dilindungi middleware `EnsureUserIsAdmin`).
- **Dashboard (`/admin`)**: Ringkasan total omzet (`paid`/`shipped`/`done`), total pesanan, pesanan perlu dikirim, katalog aktif, tabel pesanan terbaru, serta peringatan stok menipis (`≤ 5 pcs`).
- **Kelola Kategori (`/admin/kategori`)**: Tambah, edit, dan hapus kategori (dengan proteksi agar kategori yang masih memiliki produk tidak terhapus) serta dukungan URL atau unggah gambar.
- **Kelola Produk (`/admin/produk`)**: Pencarian, filter kategori & status, pagination, CRUD lengkap dengan multi-varian ukuran/stok, multi-gambar (upload file & URL, pilih gambar utama), serta toggle aktif/nonaktif cepat.
- **Kelola Pesanan (`/admin/pesanan`)**: Tab filter status lengkap dengan counter, pencarian (no. pesanan, nama, resi), update status (`pending` → `paid` → `shipped` → `done` / `cancelled` / `expired`), input nomor resi, dan modal detail pesanan.

## Menjalankan Secara Lokal

Karena berbagi database yang sama dengan `Sandang_User`, jalankan `Sandang_Admin` pada port berbeda (misal `8001`):

```powershell
# Terminal 1: Backend Laravel Admin
php artisan serve --port=8001

# Terminal 2: Frontend Vite
npm run dev
```

Lalu buka `http://127.0.0.1:8001` dan masuk dengan akun admin.

## Pengujian

```powershell
php artisan test
npm run build
```
