<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Paper;
use App\Models\Question;
use App\Models\Subject;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index()
    {
        $stats = [
            'total_questions' => Question::count(),
            'total_papers' => Paper::count(),
            'total_subjects' => Subject::count(),
            'ai_generations' => \App\Models\AiAuditLog::count(),
            'ai_success_rate' => \App\Models\AiAuditLog::count() > 0 
                ? round((\App\Models\AiAuditLog::where('status', 'success')->count() / \App\Models\AiAuditLog::count()) * 100) 
                : 100,
            'recent_papers' => Paper::with('questions.subject')->latest()->limit(5)->get(),
            'difficulty_dist' => [
                'Easy' => Question::where('difficulty', 'Easy')->count(),
                'Medium' => Question::where('difficulty', 'Medium')->count(),
                'Hard' => Question::where('difficulty', 'Hard')->count(),
            ]
        ];

        return response()->json($stats);
    }
}
