<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopController extends Controller
{
    public function home(): Response
    {
        $categories = Category::query()
            ->withCount(['products' => fn ($q) => $q->active()])
            ->orderBy('id')
            ->take(4)
            ->get()
            ->map(fn (Category $cat) => [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
                'count' => $cat->products_count,
                'image' => $cat->image_path ?: '/images/categories/batik-tenun.jpg',
                'imagePosition' => $cat->image_position ?: '50% 50%',
            ]);

        $products = Product::query()
            ->active()
            ->with(['category', 'primaryImage', 'images', 'variants'])
            ->latest()
            ->take(8)
            ->get()
            ->map(fn (Product $product) => $this->formatProduct($product));

        return Inertia::render('Home', [
            'categories' => $categories,
            'products' => $products,
        ]);
    }

    public function catalog(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));
        $categorySlug = trim((string) $request->query('kategori', ''));
        $minPrice = $request->query('min_price');
        $maxPrice = $request->query('max_price');
        $sort = (string) $request->query('sort', 'terbaru');

        $query = Product::query()
            ->active()
            ->with(['category', 'primaryImage', 'images', 'variants']);

        if ($search !== '') {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(COALESCE(description, \'\')) LIKE ?', [$term]);
            });
        }

        if ($categorySlug !== '') {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        if (is_numeric($minPrice) && (int) $minPrice >= 0) {
            $query->where('price', '>=', (int) $minPrice);
        }

        if (is_numeric($maxPrice) && (int) $maxPrice >= 0) {
            $query->where('price', '<=', (int) $maxPrice);
        }

        match ($sort) {
            'harga-asc' => $query->orderBy('price', 'asc'),
            'harga-desc' => $query->orderBy('price', 'desc'),
            'nama-asc' => $query->orderBy('name', 'asc'),
            default => $query->latest(),
        };

        $paginated = $query
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Product $product) => $this->formatProduct($product));

        $categories = Category::query()
            ->withCount(['products' => fn ($q) => $q->active()])
            ->orderBy('name')
            ->get()
            ->map(fn (Category $cat) => [
                'id' => $cat->id,
                'name' => $cat->name,
                'slug' => $cat->slug,
                'count' => $cat->products_count,
            ]);

        return Inertia::render('Catalog', [
            'categories' => $categories,
            'products' => $paginated,
            'filters' => [
                'q' => $search,
                'kategori' => $categorySlug,
                'min_price' => is_numeric($minPrice) ? (string) $minPrice : '',
                'max_price' => is_numeric($maxPrice) ? (string) $maxPrice : '',
                'sort' => $sort,
            ],
        ]);
    }

    public function show(string $slug): Response
    {
        $product = Product::query()
            ->active()
            ->with(['category', 'images', 'primaryImage', 'variants'])
            ->where('slug', $slug)
            ->firstOrFail();

        $relatedProducts = Product::query()
            ->active()
            ->with(['category', 'primaryImage', 'images', 'variants'])
            ->where('id', '!=', $product->id)
            ->orderByRaw('CASE WHEN category_id = ? THEN 0 ELSE 1 END', [$product->category_id])
            ->latest()
            ->take(4)
            ->get()
            ->map(fn (Product $item) => $this->formatProduct($item));

        return Inertia::render('ProductDetail', [
            'product' => $this->formatProduct($product),
            'relatedProducts' => $relatedProducts,
        ]);
    }

    private function formatProduct(Product $product): array
    {
        $primaryPath = $product->primaryImage?->path
            ?? $product->images->first()?->path
            ?? '/images/categories/batik-tenun.jpg';

        $allImages = $product->images->pluck('path')->values()->all();
        if (empty($allImages)) {
            $allImages = [$primaryPath];
        }

        return [
            'id' => $product->id,
            'name' => $product->name,
            'slug' => $product->slug,
            'category' => $product->category?->name ?? 'Koleksi',
            'category_slug' => $product->category?->slug ?? '',
            'price' => $product->price,
            'description' => $product->description ?? '',
            'is_new' => $product->created_at?->greaterThanOrEqualTo(now()->subDays(14)) ?? false,
            'image' => $primaryPath,
            'images' => $allImages,
            'variants' => $product->variants
                ->map(fn ($v) => [
                    'id' => $v->id,
                    'size' => $v->size,
                    'stock' => $v->stock,
                ])
                ->values()
                ->all(),
        ];
    }
}
