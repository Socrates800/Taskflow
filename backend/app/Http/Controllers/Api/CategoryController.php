<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    /**
     * Display a listing of the user's categories.
     */
    public function index(Request $request)
    {
        $categories = $request->user()->categories()->orderBy('name')->get();

        return response()->json($categories, 200);
    }

    /**
     * Store a newly created category.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $category = $request->user()->categories()->create([
            'name' => $request->name,
        ]);

        return response()->json($category, 201);
    }

    /**
     * Update the specified category.
     */
    public function update(Request $request, int $id)
    {
        $category = $request->user()->categories()->find($id);

        if (! $category) {
            return response()->json(['message' => 'Category not found.'], 404);
        }

        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        $category->update(['name' => $request->name]);

        return response()->json($category, 200);
    }

    /**
     * Remove the specified category.
     */
    public function destroy(Request $request, int $id)
    {
        $category = $request->user()->categories()->find($id);

        if (! $category) {
            return response()->json(['message' => 'Category not found.'], 404);
        }

        $category->delete();

        return response()->json(null, 204);
    }
}
