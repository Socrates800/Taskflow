<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    /**
     * Display a listing of the user's tasks.
     */
    public function index(Request $request)
    {
        $query = $request->user()->tasks()->with('category');

        if ($request->has('category_id') && $request->category_id !== '') {
            $query->where('category_id', $request->category_id);
        }
        if ($request->has('status') && $request->status !== '') {
            $query->where('status', $request->status);
        }

        $tasks = $query->orderBy('created_at', 'desc')->get();

        return response()->json($tasks, 200);
    }

    /**
     * Store a newly created task.
     */
    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'deadline' => 'nullable|date',
            'priority' => 'required|in:low,medium,high',
            'status' => 'nullable|in:pending,completed',
            'category_id' => 'nullable|exists:categories,id',
        ]);

        $data = $request->only(['title', 'description', 'deadline', 'priority', 'category_id']);
        $data['user_id'] = $request->user()->id;
        $data['status'] = $request->get('status', 'pending');

        if ($request->category_id && ! $request->user()->categories()->where('id', $request->category_id)->exists()) {
            return response()->json(['message' => 'Category not found.'], 404);
        }

        $task = Task::create($data);

        $task->load('category');

        return response()->json($task, 201);
    }

    /**
     * Update the specified task.
     */
    public function update(Request $request, int $id)
    {
        $task = $request->user()->tasks()->find($id);

        if (! $task) {
            return response()->json(['message' => 'Task not found.'], 404);
        }

        $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'deadline' => 'nullable|date',
            'priority' => 'sometimes|in:low,medium,high',
            'status' => 'sometimes|in:pending,completed',
            'category_id' => 'nullable|exists:categories,id',
        ]);

        if ($request->has('category_id') && $request->category_id && ! $request->user()->categories()->where('id', $request->category_id)->exists()) {
            return response()->json(['message' => 'Category not found.'], 404);
        }

        $task->update($request->only(['title', 'description', 'deadline', 'priority', 'status', 'category_id']));

        $task->load('category');

        return response()->json($task, 200);
    }

    /**
     * Remove the specified task.
     */
    public function destroy(Request $request, int $id)
    {
        $task = $request->user()->tasks()->find($id);

        if (! $task) {
            return response()->json(['message' => 'Task not found.'], 404);
        }

        $task->delete();

        return response()->json(null, 204);
    }

    /**
     * Update the task status.
     */
    public function updateStatus(Request $request, int $id)
    {
        $task = $request->user()->tasks()->find($id);

        if (! $task) {
            return response()->json(['message' => 'Task not found.'], 404);
        }

        $request->validate([
            'status' => 'required|in:pending,completed',
        ]);

        $task->update(['status' => $request->status]);
        $task->load('category');

        return response()->json($task, 200);
    }
}
