<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Akun Admin & Customer Demo
        User::updateOrCreate(
            ['email' => 'admin@sandang.id'],
            [
                'name' => 'Admin Sandang',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'phone' => '081200000001',
                'email_verified_at' => now(),
            ]
        );

        User::updateOrCreate(
            ['email' => 'customer@sandang.id'],
            [
                'name' => 'Nadia Putri',
                'password' => Hash::make('password'),
                'role' => 'customer',
                'phone' => '081200000002',
                'email_verified_at' => now(),
            ]
        );

        // 2. Kategori (5 kategori fashion)
        $categoryData = [
            [
                'name' => 'Kemeja & Atasan',
                'slug' => 'kemeja-atasan',
                'image_path' => 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
                'image_position' => '50% 50%',
            ],
            [
                'name' => 'Batik & Tenun',
                'slug' => 'batik-tenun',
                'image_path' => '/images/categories/batik-tenun.jpg',
                'image_position' => '50% 25%',
            ],
            [
                'name' => 'Outerwear',
                'slug' => 'outerwear',
                'image_path' => 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
                'image_position' => '50% 50%',
            ],
            [
                'name' => 'Celana & Rok',
                'slug' => 'celana-rok',
                'image_path' => 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80',
                'image_position' => '50% 50%',
            ],
            [
                'name' => 'Dress & Tunik',
                'slug' => 'dress-tunik',
                'image_path' => 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
                'image_position' => '50% 30%',
            ],
        ];

        $categories = [];
        foreach ($categoryData as $cat) {
            $categories[$cat['slug']] = Category::updateOrCreate(
                ['slug' => $cat['slug']],
                $cat
            );
        }

        // 3. 20 Produk Demo Fashion Indonesia
        $products = [
            // Kemeja & Atasan (4)
            [
                'category' => 'kemeja-atasan',
                'name' => 'Kemeja Linen Soga Lengan Panjang',
                'price' => 279000,
                'image' => 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80',
                'description' => 'Kemeja potongan santai berbahan linen campuran katun yang adem dipakai seharian. Warna coklat soga mudah dipadukan dengan celana krem maupun gelap.',
                'variants' => ['S' => 5, 'M' => 8, 'L' => 6, 'XL' => 3],
            ],
            [
                'category' => 'kemeja-atasan',
                'name' => 'Blus Katun Krem Kerah Shanghai',
                'price' => 235000,
                'image' => 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=600&q=80',
                'description' => 'Blus katun lembut warna krem gading dengan detail kerah shanghai minimalis dan kancing kayu alami.',
                'variants' => ['S' => 4, 'M' => 6, 'L' => 4, 'XL' => 2],
            ],
            [
                'category' => 'kemeja-atasan',
                'name' => 'Kemeja Oxford Karamel Reguler',
                'price' => 259000,
                'image' => 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
                'description' => 'Kemeja oxford tenunan rapat dengan tekstur halus yang rapi untuk kerja maupun pertemuan santai.',
                'variants' => ['S' => 3, 'M' => 7, 'L' => 6, 'XL' => 4],
            ],
            [
                'category' => 'kemeja-atasan',
                'name' => 'Kaos Henley Katun Combed Kopi',
                'price' => 169000,
                'image' => 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80',
                'description' => 'Kaos kerah henley berbahan katun combed 24s yang lembut, menyerap keringat, dan tidak mudah melar.',
                'variants' => ['S' => 8, 'M' => 10, 'L' => 9, 'XL' => 5],
            ],

            // Batik & Tenun (4)
            [
                'category' => 'batik-tenun',
                'name' => 'Kemeja Batik Kawung Soga Klasik',
                'price' => 349000,
                'image' => '/images/categories/batik-tenun.jpg',
                'description' => 'Batik motif kawung warna soga klasik di atas katun primisima halus dengan jahitan rapi untuk acara formal maupun kasual.',
                'variants' => ['S' => 3, 'M' => 7, 'L' => 5, 'XL' => 3],
            ],
            [
                'category' => 'batik-tenun',
                'name' => 'Kemeja Batik Parang Lengan Pendek',
                'price' => 319000,
                'image' => 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=80',
                'description' => 'Kemeja batik lengan pendek bernuansa coklat tanah dengan potongan modern yang nyaman di iklim tropis.',
                'variants' => ['S' => 4, 'M' => 6, 'L' => 6, 'XL' => 2],
            ],
            [
                'category' => 'batik-tenun',
                'name' => 'Kemeja Tenun Ikat Sumba Krem',
                'price' => 395000,
                'image' => 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=600&q=80',
                'description' => 'Aksen tenun ikat motif geometris di bagian dada dengan lapisan furing katun tipis yang lembut di kulit.',
                'variants' => ['M' => 5, 'L' => 4, 'XL' => 2],
            ],
            [
                'category' => 'batik-tenun',
                'name' => 'Blus Batik Sekar Jagad Soga',
                'price' => 289000,
                'image' => 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=600&q=80',
                'description' => 'Blus batik lengan 7/8 dengan motif soga lembut yang mudah dipadukan bersama rok lilit atau celana kulot.',
                'variants' => ['S' => 5, 'M' => 6, 'L' => 4],
            ],

            // Outerwear (4)
            [
                'category' => 'outerwear',
                'name' => 'Outer Tenun Senja Oversize',
                'price' => 389000,
                'image' => 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80',
                'description' => 'Outerwear ringan beraksen motif tenun bernuansa karamel dan krem. Cocok sebagai luaran kerja maupun acara santai sore hari.',
                'variants' => ['M' => 4, 'L' => 5, 'XL' => 2],
            ],
            [
                'category' => 'outerwear',
                'name' => 'Kardigan Rajut Kopi Susu',
                'price' => 315000,
                'image' => 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=600&q=80',
                'description' => 'Kardigan rajut ringan yang hangat tanpa terasa gerah, ideal untuk ruangan ber-AC maupun perjalanan.',
                'variants' => ['M' => 5, 'L' => 4, 'XL' => 3],
            ],
            [
                'category' => 'outerwear',
                'name' => 'Jaket Kanvas Espresso Workwear',
                'price' => 429000,
                'image' => 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
                'description' => 'Jaket kanvas katun tebal dengan dua saku tempel depan dan kancing logam bernuansa kuningan tua.',
                'variants' => ['M' => 4, 'L' => 6, 'XL' => 3],
            ],
            [
                'category' => 'outerwear',
                'name' => 'Blazer Linen Pasir Relaxed',
                'price' => 449000,
                'image' => 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=600&q=80',
                'description' => 'Blazer linen tanpa bantalan bahu berlebih, memberi siluet rapi sekaligus santai.',
                'variants' => ['S' => 3, 'M' => 5, 'L' => 4],
            ],

            // Celana & Rok (4)
            [
                'category' => 'celana-rok',
                'name' => 'Celana Kulot Katun Kayu',
                'price' => 245000,
                'image' => 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
                'description' => 'Celana kulot potongan lurus berpinggang karet belakang dengan saku samping fungsional.',
                'variants' => ['S' => 6, 'M' => 9, 'L' => 5, 'XL' => 3],
            ],
            [
                'category' => 'celana-rok',
                'name' => 'Rok A-Line Tenun Lilit',
                'price' => 269000,
                'image' => 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=600&q=80',
                'description' => 'Rok potongan A-line dengan aksen lilit depan yang nyaman bergerak dan mudah dipadukan dengan atasan polos.',
                'variants' => ['S' => 4, 'M' => 5, 'L' => 3],
            ],
            [
                'category' => 'celana-rok',
                'name' => 'Celana Chino Slim Pasir Hangat',
                'price' => 289000,
                'image' => 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80',
                'description' => 'Celana chino katun twill dengan sedikit elastis untuk kenyamanan aktivitas harian.',
                'variants' => ['S' => 4, 'M' => 8, 'L' => 7, 'XL' => 4],
            ],
            [
                'category' => 'celana-rok',
                'name' => 'Celana Linen Drawstring Krem',
                'price' => 255000,
                'image' => 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=600&q=80',
                'description' => 'Celana panjang linen bertali serut yang ringan dan sejuk untuk akhir pekan.',
                'variants' => ['S' => 5, 'M' => 6, 'L' => 5],
            ],

            // Dress & Tunik (4)
            [
                'category' => 'dress-tunik',
                'name' => 'Tunik Batik Soga Modern',
                'price' => 329000,
                'image' => 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
                'description' => 'Tunik batik motif geometris hangat dengan panjang selutut dan lengan manset berkancing.',
                'variants' => ['S' => 5, 'M' => 8, 'L' => 5, 'XL' => 2],
            ],
            [
                'category' => 'dress-tunik',
                'name' => 'Midi Dress Linen Karamel',
                'price' => 359000,
                'image' => 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=80',
                'description' => 'Midi dress linen potongan A-line dengan tali pinggang lepasan dan saku tersembunyi di sisi kanan-kiri.',
                'variants' => ['S' => 4, 'M' => 6, 'L' => 4],
            ],
            [
                'category' => 'dress-tunik',
                'name' => 'Tunik Katun Slub Gading',
                'price' => 275000,
                'image' => 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=600&q=80',
                'description' => 'Tunik katun bertekstur slub lembut warna krem gading dengan bukaan kancing depan.',
                'variants' => ['S' => 6, 'M' => 7, 'L' => 5],
            ],
            [
                'category' => 'dress-tunik',
                'name' => 'Gamis Katun Toyobo Espresso',
                'price' => 379000,
                'image' => 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?auto=format&fit=crop&w=600&q=80',
                'description' => 'Gamis katun toyobo jatuh rapi berwarna coklat espresso dengan detail lipit halus di bagian dada.',
                'variants' => ['S' => 3, 'M' => 6, 'L' => 5, 'XL' => 3],
            ],
        ];

        foreach ($products as $item) {
            $slug = Str::slug($item['name']);
            $product = Product::updateOrCreate(
                ['slug' => $slug],
                [
                    'category_id' => $categories[$item['category']]->id,
                    'name' => $item['name'],
                    'description' => $item['description'],
                    'price' => $item['price'],
                    'is_active' => true,
                ]
            );

            ProductImage::updateOrCreate(
                ['product_id' => $product->id, 'is_primary' => true],
                ['path' => $item['image'], 'sort_order' => 0]
            );

            foreach ($item['variants'] as $size => $stock) {
                ProductVariant::updateOrCreate(
                    ['product_id' => $product->id, 'size' => $size],
                    ['stock' => $stock]
                );
            }
        }
    }
}
