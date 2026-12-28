<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        $categories = Category::query()
            ->withCount('products')
            ->orderBy('name')
            ->get()
            ->map(fn (Category $category) => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'image_path' => $category->image_path,
                'image_position' => $category->image_position ?: '50% 50%',
                'products_count' => $category->products_count,
                'created_at' => $category->created_at?->toISOString(),
            ]);

        return Inertia::render('Admin/Categories', [
            'categories' => $categories,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'image_path' => ['nullable', 'string', 'max:500'],
            'image_file' => ['nullable', 'image', 'max:4096'],
            'image_position' => ['nullable', 'string', 'max:30'],
        ], [
            'name.required' => 'Nama kategori wajib diisi.',
        ]);

        $imagePath = $validated['image_path'] ?? null;
        if ($request->hasFile('image_file')) {
            $stored = $request->file('image_file')->store('categories', 'public');
            $imagePath = '/storage/'.$stored;
        }

        $category = Category::create([
            'name' => trim($validated['name']),
            'slug' => $this->generateUniqueSlug($validated['name']),
            'image_path' => $imagePath ?: null,
            'image_position' => ($validated['image_position'] ?? null) ?: '50% 50%',
        ]);

        return back()->with('success', "Kategori \"{$category->name}\" berhasil ditambahkan.");
    }

    public function update(Request $request, Category $category): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'image_path' => ['nullable', 'string', 'max:500'],
            'image_file' => ['nullable', 'image', 'max:4096'],
            'image_position' => ['nullable', 'string', 'max:30'],
        ], [
            'name.required' => 'Nama kategori wajib diisi.',
        ]);

        $name = trim($validated['name']);
        $slug = $category->name === $name
            ? $category->slug
            : $this->generateUniqueSlug($name, $category->id);

        $imagePath = $validated['image_path'] ?? $category->image_path;
        if ($request->hasFile('image_file')) {
            $this->deleteLocalImage($category->image_path);
            $stored = $request->file('image_file')->store('categories', 'public');
            $imagePath = '/storage/'.$stored;
        }

        $category->update([
            'name' => $name,
            'slug' => $slug,
            'image_path' => $imagePath ?: null,
            'image_position' => ($validated['image_position'] ?? null) ?: '50% 50%',
        ]);

        return back()->with('success', "Kategori \"{$category->name}\" berhasil diperbarui.");
    }

    public function destroy(Category $category): RedirectResponse
    {
        if ($category->products()->exists()) {
            return back()->with('error', "Kategori \"{$category->name}\" tidak dapat dihapus karena masih memiliki produk.");
        }

        $this->deleteLocalImage($category->image_path);
        $name = $category->name;
        $category->delete();

        return back()->with('success', "Kategori \"{$name}\" berhasil dihapus.");
    }

    private function generateUniqueSlug(string $name, ?int $ignoreId = null): string
    {
        $base = Str::slug($name) ?: 'kategori';
        $slug = $base;
        $counter = 2;

        while (
            Category::query()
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
