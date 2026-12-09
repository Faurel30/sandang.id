export const MOCK_CATEGORIES = [
    {
        name: 'Kemeja & Atasan',
        slug: 'kemeja-atasan',
        count: 6,
        image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
    },
    {
        name: 'Batik & Tenun',
        slug: 'batik-tenun',
        count: 5,
        image: '/images/categories/batik-tenun.jpg',
    },
    {
        name: 'Outerwear',
        slug: 'outerwear',
        count: 4,
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
    },
    {
        name: 'Celana & Rok',
        slug: 'celana-rok',
        count: 5,
        image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80',
    },
];

export const MOCK_PRODUCTS = [
    {
        id: 1,
        name: 'Kemeja Linen Soga Lengan Panjang',
        slug: 'kemeja-linen-soga-lengan-panjang',
        category: 'Kemeja & Atasan',
        category_slug: 'kemeja-atasan',
        price: 279000,
        is_new: true,
        image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80',
        description:
            'Kemeja potongan santai berbahan linen campuran katun yang adem dipakai seharian. Warna coklat soga mudah dipadukan dengan celana krem maupun gelap.',
        variants: [
            { id: 101, size: 'S', stock: 5 },
            { id: 102, size: 'M', stock: 8 },
            { id: 103, size: 'L', stock: 6 },
            { id: 104, size: 'XL', stock: 3 },
        ],
    },
    {
        id: 2,
        name: 'Outer Tenun Senja Oversize',
        slug: 'outer-tenun-senja-oversize',
        category: 'Outerwear',
        category_slug: 'outerwear',
        price: 389000,
        is_new: true,
        image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80',
        description:
            'Outerwear ringan beraksen motif tenun bernuansa karamel dan krem. Cocok sebagai luaran kerja maupun acara santai sore hari.',
        variants: [
            { id: 201, size: 'M', stock: 4 },
            { id: 202, size: 'L', stock: 5 },
            { id: 203, size: 'XL', stock: 2 },
        ],
    },
    {
        id: 3,
        name: 'Kemeja Batik Kawung Soga Klasik',
        slug: 'kemeja-batik-kawung-soga-klasik',
        category: 'Batik & Tenun',
        category_slug: 'batik-tenun',
        price: 349000,
        is_new: false,
        image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=80',
        description:
            'Batik motif kawung warna soga klasik di atas katun primisima halus dengan jahitan rapi untuk acara formal maupun kasual.',
        variants: [
            { id: 301, size: 'S', stock: 3 },
            { id: 302, size: 'M', stock: 7 },
            { id: 303, size: 'L', stock: 4 },
        ],
    },
    {
        id: 4,
        name: 'Celana Kulot Katun Kayu',
        slug: 'celana-kulot-katun-kayu',
        category: 'Celana & Rok',
        category_slug: 'celana-rok',
        price: 245000,
        is_new: false,
        image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
        description:
            'Celana kulot potongan lurus berpinggang karet belakang dengan saku samping fungsional.',
        variants: [
            { id: 401, size: 'S', stock: 6 },
            { id: 402, size: 'M', stock: 9 },
            { id: 403, size: 'L', stock: 5 },
        ],
    },
    {
        id: 5,
        name: 'Blus Katun Krem Kerah Shanghai',
        slug: 'blus-katun-krem-kerah-shanghai',
        category: 'Kemeja & Atasan',
        category_slug: 'kemeja-atasan',
        price: 235000,
        is_new: true,
        image: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=600&q=80',
        description:
            'Blus katun lembut warna krem gading dengan detail kerah shanghai minimalis dan kancing kayu.',
        variants: [
            { id: 501, size: 'S', stock: 4 },
            { id: 502, size: 'M', stock: 6 },
            { id: 503, size: 'L', stock: 0 },
        ],
    },
    {
        id: 6,
        name: 'Kardigan Rajut Kopi Susu',
        slug: 'kardigan-rajut-kopi-susu',
        category: 'Outerwear',
        category_slug: 'outerwear',
        price: 315000,
        is_new: false,
        image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80',
        description:
            'Kardigan rajut ringan yang hangat tanpa terasa gerah, ideal untuk ruangan ber-AC maupun perjalanan.',
        variants: [
            { id: 601, size: 'M', stock: 5 },
            { id: 602, size: 'L', stock: 4 },
        ],
    },
    {
        id: 7,
        name: 'Rok A-Line Tenun Lilit',
        slug: 'rok-a-line-tenun-lilit',
        category: 'Celana & Rok',
        category_slug: 'celana-rok',
        price: 269000,
        is_new: false,
        image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=600&q=80',
        description:
            'Rok potongan A-line dengan aksen lilit depan yang nyaman bergerak dan mudah dipadukan dengan atasan polos.',
        variants: [
            { id: 701, size: 'S', stock: 0 },
            { id: 702, size: 'M', stock: 0 },
        ],
    },
    {
        id: 8,
        name: 'Tunik Batik Soga Modern',
        slug: 'tunik-batik-soga-modern',
        category: 'Batik & Tenun',
        category_slug: 'batik-tenun',
        price: 329000,
        is_new: true,
        image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
        description:
            'Tunik batik motif geometris hangat dengan panjang selutut dan lengan manset berkancing.',
        variants: [
            { id: 801, size: 'S', stock: 5 },
            { id: 802, size: 'M', stock: 8 },
            { id: 803, size: 'L', stock: 5 },
        ],
    },
];

// Override R-37 disetujui pemilik proyek untuk section testimoni statis di Beranda
export const MOCK_TESTIMONIALS = [
    {
        id: 1,
        name: 'Nadia Putri',
        city: 'Bandung',
        rating: 5,
        quote: 'Bahan linennya adem dan warna coklat soganya persis seperti di foto. Jahitannya juga rapi.',
    },
    {
        id: 2,
        name: 'Dimas Pratama',
        city: 'Jakarta',
        rating: 5,
        quote: 'Kemeja batik kawungnya pas di badan, enak dipakai ke kantor maupun acara keluarga.',
    },
    {
        id: 3,
        name: 'Rani Kusuma',
        city: 'Yogyakarta',
        rating: 5,
        quote: 'Proses bayar lewat Midtrans cepat dan status pesanannya jelas sampai barang tiba.',
    },
];