# Design System – Sandang.id

Toko fashion Indonesia dengan nuansa **coklat hangat** (kopi, kayu, batik soga, kulit). Stack: **React + Tailwind CSS** (Inertia.js + Vite) + Framer Motion.

## 1. Referensi & Yang Diambil
| Referensi | Diambil |
|---|---|
| ShopEase | Struktur beranda: header + search, hero, kategori, banner promo, grid produk dengan tab, strip keunggulan, footer coklat tua |
| Atelier Sahel | Tipografi serif editorial dengan kata italic beraksen, background krem, pill filter, foto produk besar, label kecil uppercase |
| Moon Boutique | Palet coklat-krem, nav bar coklat, banner promo coklat, section testimoni, footer coklat |

## 2. Prinsip
- **Hangat & Indonesia:** coklat soga, krem, sentuhan emas/terakota.
- **Editorial:** whitespace banyak, foto produk besar, heading serif.
- **Smooth:** transisi halus di semua interaksi, tanpa lompatan layout.
- **Mobile-first** dan aksesibel (kontras ≥ 4.5:1).

## 3. Warna
| Token | Hex | Penggunaan |
|---|---|---|
| `cream-50` | `#FBF7F2` | Background halaman |
| `cream-100` | `#F5ECE1` | Section alternatif, strip keunggulan |
| `cream-200` | `#EADBC8` | Border, divider |
| `sand-400` | `#C9A27E` | Ikon, aksen lembut |
| `caramel-500` | `#A9714B` | Hover, aksen |
| `soga-600` | `#8B5A3C` | **Primary** (tombol, link aktif, banner) |
| `soga-800` | `#5C3A26` | Primary gelap (hover, nav bar) |
| `espresso-900` | `#2E1D14` | Footer, teks utama, topbar |
| `terracotta-500` | `#C2410C` | Badge diskon/sale |
| `gold-500` | `#C8963E` | Rating bintang, highlight |
| `success` | `#4D7C0F` | Paid, Done |
| `warning` | `#B45309` | Pending |
| `info` | `#1D4ED8` | Shipped |
| `danger` | `#B91C1C` | Cancelled, error, stok habis |

Teks: utama `espresso-900`, sekunder `#6B5444`, placeholder `#9C8573`.

`tailwind.config.js`:
```js
import defaultTheme from 'tailwindcss/defaultTheme';

export default {
  content: ['./resources/views/**/*.blade.php', './resources/js/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: { 50: '#FBF7F2', 100: '#F5ECE1', 200: '#EADBC8' },
        sand: { 400: '#C9A27E' },
        caramel: { 500: '#A9714B' },
        soga: { 600: '#8B5A3C', 800: '#5C3A26' },
        espresso: { 900: '#2E1D14' },
        terracotta: { 500: '#C2410C' },
        gold: { 500: '#C8963E' },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', ...defaultTheme.fontFamily.serif],
        sans: ['"Plus Jakarta Sans"', ...defaultTheme.fontFamily.sans],
        script: ['"Playfair Display"', 'serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(92,58,38,0.08)',
        lift: '0 12px 28px rgba(92,58,38,0.16)',
      },
      transitionTimingFunction: { smooth: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
};
```

## 4. Tipografi
- **Heading:** Cormorant Garamond (serif elegan). Kata kunci dibuat *italic* berwarna `soga-600` (gaya Atelier Sahel), contoh: "Gaya lokal, *bangga nusantara*."
- **Body/UI:** Plus Jakarta Sans.
- **Label kecil:** uppercase, `tracking-widest`, `text-xs text-soga-600`.

| Elemen | Kelas |
|---|---|
| Hero | `font-display text-5xl md:text-7xl leading-[1.05] text-espresso-900` |
| H1 | `font-display text-4xl md:text-5xl` |
| H2 | `font-display text-3xl` |
| H3 | `font-sans text-lg font-semibold` |
| Body | `text-base text-[#6B5444]` |
| Eyebrow | `text-xs uppercase tracking-widest text-soga-600` |
| Harga | `font-semibold text-espresso-900` |
| Harga coret | `text-sm text-[#9C8573] line-through` |

## 5. Spacing, Radius, Shadow
- Container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`; jarak section `py-12 md:py-20`.
- Radius: kartu `rounded-2xl`, tombol `rounded-full` (primary) / `rounded-xl`, input `rounded-xl`, badge `rounded-full`.
- Shadow: `shadow-card`, hover `shadow-lift`.
- Breakpoint: `sm 640`, `md 768`, `lg 1024`, `xl 1280`.

## 6. Komponen React (`resources/js/Components`)
`Button`, `Input`, `ProductCard`, `Badge`, `Navbar`, `Footer`, `Modal`, `Toast`, `Skeleton`, `SectionHeading`, `FeatureStrip`, `CategoryCard`, `QuantityInput`, `SizeSelector`, `OrderStatusBadge`, `Pagination`, `EmptyState`.

### Button
```jsx
const base = 'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-caramel-500 focus-visible:ring-offset-2 disabled:opacity-50 active:scale-[0.98]';
const variants = {
  primary: 'bg-soga-600 text-white hover:bg-soga-800',
  secondary: 'border border-soga-600 text-soga-600 hover:bg-cream-100',
  dark: 'bg-espresso-900 text-white hover:bg-soga-800',
  danger: 'bg-red-700 text-white hover:bg-red-800',
};
```

### Input
`w-full rounded-xl border border-cream-200 bg-white px-4 py-2.5 text-sm focus:border-soga-600 focus:ring-soga-600`; error: `text-xs text-red-700`.

### ProductCard (mengacu ShopEase)
- Wrapper: `group rounded-2xl bg-white p-3 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift`.
- Gambar `aspect-[4/5] rounded-xl object-cover`, zoom halus `group-hover:scale-105` (container `overflow-hidden`).
- Badge kiri atas: "Baru" (`bg-soga-600 text-white`), "-20%" (`bg-terracotta-500 text-white`); ikon wishlist kanan atas (opsional, di luar MVP).
- Nama (`text-sm`), kategori (`text-xs`), harga + harga coret.
- Tombol "Tambah ke Keranjang" full-width `rounded-xl bg-soga-600`.

### Badge Status Pesanan
| Status | Kelas |
|---|---|
| pending | `bg-amber-100 text-amber-800` |
| paid | `bg-green-100 text-green-800` |
| shipped | `bg-blue-100 text-blue-800` |
| done | `bg-cream-200 text-espresso-900` |
| cancelled/expired | `bg-red-100 text-red-800` |

### Navbar
- Topbar `bg-espresso-900 text-cream-100 text-xs` (info gratis/flat ongkir).
- Header putih-krem: logo kiri, search tengah (pill, tombol coklat bulat), kanan: Akun, Keranjang (badge jumlah).
- Menu kategori di baris kedua, link aktif ber-underline `soga-600`. Sticky saat scroll. Mobile: drawer.

### Footer
`bg-espresso-900 text-cream-100`: logo + deskripsi + sosial, Tautan Cepat, Kategori, Newsletter (opsional). Baris hak cipta di bawah.

## 7. Layout Halaman

### Beranda
1. **Hero** (gaya ShopEase/Atelier): background gradient krem-karamel, eyebrow "KOLEKSI BARU", headline serif dengan kata italic coklat, deskripsi, CTA "Belanja Sekarang", foto produk besar kanan.
2. **Strip keunggulan** (4 kolom, `bg-cream-100`): Ongkir flat, Pembayaran aman (Midtrans), Kualitas terjamin, Pesanan mudah dilacak.
3. **Kategori:** 4–6 kartu gambar `rounded-2xl` + nama + panah.
4. **Banner promo** (gaya Moon Boutique): blok `bg-soga-600` dengan foto, teks serif, CTA putih. (Konten statis.)
5. **Produk populer:** tab/pill filter kategori (aktif `bg-espresso-900 text-white`, lainnya outline) + grid produk.
6. **Testimoni:** 3–4 kutipan statis dengan bintang emas.
7. Footer.

### Katalog
Desktop: sidebar filter (kategori, harga) + grid `grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6`; sort di atas. Mobile: filter dalam drawer.

### Detail Produk
Kiri galeri (utama + thumbnail), kanan: nama (serif), harga, `SizeSelector` (chip), `QuantityInput`, tombol Keranjang/Beli, deskripsi (accordion).

### Keranjang & Checkout
Dua kolom: item/form alamat | ringkasan sticky (subtotal, ongkir flat, total, tombol bayar). Mobile: ringkasan di bawah.

### Admin
Sidebar `bg-espresso-900`, konten `bg-cream-50`. Dashboard: 3 kartu statistik + tabel pesanan terbaru. Tabel: header `bg-cream-100 text-xs uppercase`, baris `divide-y divide-cream-200`.

## 8. Smooth Experience (wajib)
- **Navigasi:** Inertia `<Link prefetch>` + progress bar tipis berwarna `soga-600` (`@inertiajs/progress`/bawaan).
- **Transisi halaman:** Framer Motion `AnimatePresence`, fade + naik 8px, durasi 0.25–0.35s, easing `smooth`.
- **Komponen:** hover/focus `transition duration-200`; kartu naik 4px saat hover.
- **Scroll reveal:** section muncul dengan `whileInView` (sekali saja).
- **Keranjang:** optimistic update, animasi badge jumlah, toast saat tambah item.
- **Loading:** `Skeleton` (`animate-pulse bg-cream-200`) untuk grid produk; spinner pada tombol submit.
- **Gambar:** WebP, `loading="lazy"`, `width/height` atau `aspect-*` tetap, placeholder blur `bg-cream-100`.
- **Performa:** code splitting per halaman, hindari animasi `width/height/top/left` (pakai `transform`/`opacity`).
- **Aksesibilitas gerak:** nonaktifkan animasi bila `prefers-reduced-motion`.
- Aktifkan `scroll-behavior: smooth` untuk anchor.

## 9. Aset
- Ikon: Lucide React / Heroicons (stroke 1.5, 20–24px).
- Foto produk: rasio 4:5, maks 1200px, WebP. Foto seeder demo dari Unsplash (fashion, tone hangat).
- Ilustrasi dekoratif opsional: motif batik/daun halus berwarna `cream-200` sebagai ornamen.
- Logo: wordmark "Sandang" (serif) + ".id" (sans, `soga-600`), favicon monogram "S" coklat.

## 10. Aksesibilitas
- `alt` pada gambar, focus ring terlihat, target sentuh ≥ 44px.
- Status tidak hanya warna (sertakan teks).
- Kontras: teks putih di atas `soga-600`/`soga-800` lolos AA; hindari teks `sand-400` pada krem untuk teks penting.

## 11. Struktur Folder
```
resources/js/
├── app.jsx
├── Layouts/ (ShopLayout.jsx, AdminLayout.jsx, GuestLayout.jsx)
├── Components/ (Button, ProductCard, Navbar, Footer, Skeleton, Toast, ...)
├── Pages/
│   ├── Home.jsx · Catalog.jsx · ProductDetail.jsx
│   ├── Cart.jsx · Checkout.jsx · Orders/
│   └── Admin/ (Dashboard, Products, Categories, Orders)
└── lib/ (format.js, motion.js)
```
