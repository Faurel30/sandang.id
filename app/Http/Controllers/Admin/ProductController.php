<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $search = trim((string) $request->query('q', ''));
        $categoryId = $request->query('category_id', '');
        $status = (string) $request->query('status', 'all');

        $query = Product::query()
            ->with(['category:id,name,slug', 'images', 'primaryImage', 'variants']);

        if ($search !== '') {
            $term = '%'.mb_strtolower($search).'%';
            $query->where(function ($q) use ($term) {
                $q->whereRaw('LOWER(name) LIKE ?', [$term])
                    ->orWhereRaw('LOWER(slug) LIKE ?', [$term]);
            });
        }

        if (is_numeric($categoryId)) {
            $query->where('category_id', (int) $categoryId);
        }

        if ($status === 'active') {
            $query->where('is_active', true);
        } elseif ($status === 'inactive') {
            $query->where('is_active', false);
        }

        $products = $query
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Product $product) => [
                'id' => $product->id,
                'category_id' => $product->category_id,
                'category_name' => $product->category?->name ?? '-',
                'name' => $product->name,
                'slug' => $product->slug,
                'description' => $product->description ?? '',
                'price' => $product->price,
                'is_active' => $product->is_active,
                'total_stock' => (int) $product->variants->sum('stock'),
                'primary_image' => $product->primaryImage?->path ?? $product->images->first()?->path,
                'images' => $product->images->map(fn (ProductImage $img) => [
                    'id' => $img->id,
                    'path' => $img->path,
                    'is_primary' => $img->is_primary,
                    'sort_order' => $img->sort_order,
                ])->values(),
                'variants' => $product->variants->map(fn (ProductVariant $v) => [
                    'id' => $v->id,
                    'size' => $v->size,
                    'stock' => $v->stock,
                ])->values(),
            ]);

        $categories = Category::query()
            ->orderBy('name')
            ->get(['id', 'name', 'slug']);

        return Inertia::render('Admin/Products', [
            'products' => $products,
            'categories' => $categories,
            'filters' => [
                'q' => $search,
                'category_id' => is_numeric($categoryId) ? (string) $categoryId : '',
                'status' => $status,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string', 'max:5000'],
            'price' => ['required', 'integer', 'min:1000'],
            'is_active' => ['boolean'],
            'variants' => ['required', 'array', 'min:1'],
            'variants.*.size' => ['required', 'string', 'max:20', 'distinct'],
            'variants.*.stock' => ['required', 'integer', 'min:0'],
            'image_urls' => ['nullable', 'array'],
            'image_urls.*' => ['nullable', 'string', 'max:500'],
            'uploaded_images' => ['nullable', 'array'],
            'uploaded_images.*' => ['image', 'max:4096'],
        ], [
            'name.required' => 'Nama produk wajib diisi.',
            'category_id.required' => 'Kategori wajib dipilih.',
            'price.min' => 'Harga minimal Rp1.000.',
            'variants.required' => 'Minimal tambahkan 1 varian ukuran.',
            'variants.*.size.distinct' => 'Ukuran varian tidak boleh duplikat.',
        ]);

        $product = DB::transaction(function () use ($request, $validated) {
            $product = Product::create([
                'category_id' => (int) $validated['category_id'],
                'name' => trim($validated['name']),
                'slug' => $this->generateUniqueSlug($validated['name']),
                'description' => $validated['description'] ?? null,
                'price' => (int) $validated['price'],
                'is_active' => (bool) ($validated['is_active'] ?? true),
            ]);

            foreach ($validated['variants'] as $variant) {
                $product->variants()->create([
                    'size' => strtoupper(trim($variant['size'])),
                    'stock' => (int) $variant['stock'],
                ]);
            }

            $paths = [];
            if ($request->hasFile('uploaded_images')) {
                foreach ($request->file('uploaded_images') as $file) {
                    $stored = $file->store('products', 'public');
                    $paths[] = '/storage/'.$stored;
                }
            }

            foreach ($validated['image_urls'] ?? [] as $url) {
                $clean = trim((string) $url);
                if ($clean !== '') {
                    $paths[] = $clean;
                }
            }

            foreach ($paths as $index => $path) {
                $product->images()->create([
                    'path' => $path,
                    'is_primary' => $index === 0,
                    'sort_order' => $index,
                ]);
            }

            return $product;
        });

        return back()->with('success', "Produk \"{$product->name}\" berhasil ditambahkan.");
    }

    public function update(Request $request, Product $product): RedirectResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:180'],
            'description' => ['nullable', 'string', 'max:5000'],
            'price' => ['required', 'integer', 'min:1000'],
            'is_active' => ['boolean'],
            'variants' => ['required', 'array', 'min:1'],
            'variants.*.size' => ['required', 'string', 'max:20', 'distinct'],
            'variants.*.stock' => ['required', 'integer', 'min:0'],
            'image_urls' => ['nullable', 'array'],
            'image_urls.*' => ['nullable', 'string', 'max:500'],
            'uploaded_images' => ['nullable', 'array'],
            'uploaded_images.*' => ['image', 'max:4096'],
            'removed_image_ids' => ['nullable', 'array'],
            'removed_image_ids.*' => ['integer'],
            'primary_image_id' => ['nullable', 'integer'],
        ], [
            'name.required' => 'Nama produk wajib diisi.',
            'price.min' => 'Harga minimal Rp1.000.',
            'variants.required' => 'Minimal harus ada 1 varian ukuran.',
            'variants.*.size.distinct' => 'Ukuran varian tidak boleh duplikat.',
        ]);

        DB::transaction(function () use ($request, $product, $validated) {
            $name = trim($validated['name']);
            $slug = $product->name === $name
                ? $product->slug
                : $this->generateUniqueSlug($name, $product->id);

            $product->update([
                'category_id' => (int) $validated['category_id'],
                'name' => $name,
                'slug' => $slug,
                'description' => $validated['description'] ?? null,
                'price' => (int) $validated['price'],
                'is_active' => (bool) ($validated['is_active'] ?? true),
            ]);

            // Sync variants cleanly by size so existing order_items references stay intact
            $incomingSizes = [];
            foreach ($validated['variants'] as $variant) {
                $size = strtoupper(trim($variant['size']));
                $incomingSizes[] = $size;

                $product->variants()->updateOrCreate(
                    ['size' => $size],
                    ['stock' => (int) $variant['stock']],
                );
            }

            $product->variants()->whereNotIn('size', $incomingSizes)->delete();

            // Remove deleted images
            $removedIds = $validated['removed_image_ids'] ?? [];
            if (! empty($removedIds)) {
                $toDelete = $product->images()->whereIn('id', $removedIds)->get();
                foreach ($toDelete as $img) {
                    $this->deleteLocalImage($img->path);
                    $img->delete();
                }
            }

            // Append newly uploaded files or URLs
            $nextSort = ((int) $product->images()->max('sort_order')) + 1;
            $newPaths = [];

            if ($request->hasFile('uploaded_images')) {
                foreach ($request->file('uploaded_images') as $file) {
                    $stored = $file->store('products', 'public');
                    $newPaths[] = '/storage/'.$stored;
                }
            }

            foreach ($validated['image_urls'] ?? [] as $url) {
                $clean = trim((string) $url);
                if ($clean !== '') {
                    $newPaths[] = $clean;
                }
            }

            foreach ($newPaths as $path) {
                $product->images()->create([
                    'path' => $path,
                    'is_primary' => false,
                    'sort_order' => $nextSort++,
                ]);
            }

            // Ensure primary image is set
            $primaryId = $validated['primary_image_id'] ?? null;
            $remainingImages = $product->images()->orderBy('sort_order')->get();

            if ($remainingImages->isNotEmpty()) {
                $chosenId = ($primaryId && $remainingImages->contains('id', (int) $primaryId))
                    ? (int) $primaryId
                    : ($remainingImages->firstWhere('is_primary', true)?->id ?? $remainingImages->first()->id);

                $product->images()->update(['is_primary' => false]);
                $product->images()->where('id', $chosenId)->update(['is_primary' => true]);
            }
        });

        return back()->with('success', "Produk \"{$product->name}\" berhasil diperbarui.");
    }

    public function toggle(Product $product): RedirectResponse
    {
        $product->update([
            'is_active' => ! $product->is_active,
        ]);

        $label = $product->is_active ? 'diaktifkan' : 'dinonaktifkan';

        return back()->with('success', "Produk \"{$product->name}\" berhasil {$label}.");
    }

    public function destroy(Product $product): RedirectResponse
    {
        $name = $product->name;

        foreach ($product->images as $img) {
            $this->deleteLocalImage($img->path);
        }

        $product->delete();

        return back()->with('success', "Produk \"{$name}\" berhasil dihapus.");
    }

    private function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'produk';
        $slug = $base;
        $counter = 2;

        while (
            Product::query()
                ->where('slug', $slug)
                ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
                ->exists()
        ) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }

    private function deleteLocalImage(?string $path): void
    {
        if ($path && str_starts_with($path, '/storage/')) {
            Storage::disk('public')->delete(substr($path, strlen('/storage/')));
        }
    }
}
