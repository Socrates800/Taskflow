<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Get dashboard statistics (task counts and date-based info).
     */
    public function stats(Request $request)
    {
        $user = $request->user();
        $today = Carbon::today()->toDateString();

        $total = $user->tasks()->count();
        $completed = $user->tasks()->where('status', 'completed')->count();
        $pending = $user->tasks()->where('status', 'pending')->count();

        // Overdue: pending tasks with deadline before today
        $overdue = $user->tasks()
            ->where('status', 'pending')
            ->whereNotNull('deadline')
            ->whereDate('deadline', '<', $today)
            ->count();

        // Due today: tasks with deadline = today
        $dueToday = $user->tasks()
            ->whereNotNull('deadline')
            ->whereDate('deadline', $today)
            ->count();

        // Tasks created today (for welcome popup)
        $tasksCreatedToday = $user->tasks()
            ->whereDate('created_at', $today)
            ->count();

        return response()->json([
            'total' => $total,
            'completed' => $completed,
            'pending' => $pending,
            'overdue' => $overdue,
            'due_today' => $dueToday,
            'tasks_created_today' => $tasksCreatedToday,
        ], 200);
    }
}
