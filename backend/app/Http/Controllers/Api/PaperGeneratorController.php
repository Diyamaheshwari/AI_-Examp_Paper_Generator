<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Paper;
use App\Models\Question;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class PaperGeneratorController extends Controller
{
    public function index()
    {
        return response()->json(Paper::with(['questions.subject', 'questions.topic'])->latest()->get());
    }

    public function show($id)
    {
        $paper = Paper::with(['questions' => function($q) {
            $q->with(['options', 'subject', 'topic'])->orderBy('paper_question.sort_order');
        }])->findOrFail($id);
        
        return response()->json($paper);
    }

    public function generate(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string',
            'total_questions' => 'required|integer|min:1',
            'difficulties' => 'required|array', // e.g., ['Easy' => 50, 'Medium' => 30, 'Hard' => 20]
            'subject_id' => 'required|exists:subjects,id',
        ]);

        $selectedQuestions = collect();

        // Very basic randomization logic matching ratios
        foreach ($validated['difficulties'] as $difficulty => $percentage) {
            $numNeeded = (int) round(($percentage / 100) * $validated['total_questions']);
            
            $pool = Question::where('subject_id', $validated['subject_id'])
                            ->where('difficulty', $difficulty)
                            ->inRandomOrder()
                            ->limit($numNeeded)
                            ->get();
                            
            $selectedQuestions = $selectedQuestions->concat($pool);
        }

        // Just in case rounding errors cause us to have fewer or more questions
        $selectedQuestions = $selectedQuestions->take($validated['total_questions']);

        $totalMarks = $selectedQuestions->sum('marks');

        $paper = Paper::create([
            'title' => $validated['title'],
            'total_marks' => $totalMarks,
            'total_questions' => $selectedQuestions->count(),
            'duration' => '3 Hours', // Default duration
            'instructions' => 'Answer all questions. For MCQ, choose the correct alphabet.', // Default instructions
            'configuration' => json_encode($validated),
        ]);

        $paper->questions()->attach($selectedQuestions->pluck('id'));

        return response()->json($paper->load('questions.options'), 201);
    }
    public function update(Request $request, $id)
    {
        $paper = Paper::findOrFail($id);
        
        $validated = $request->validate([
            'title' => 'string',
            'duration' => 'string',
            'instructions' => 'string',
            'questions' => 'array', // Array of objects {id, marks, sort_order}
        ]);

        $paper->update([
            'title' => $validated['title'] ?? $paper->title,
            'duration' => $validated['duration'] ?? $paper->duration,
            'instructions' => $validated['instructions'] ?? $paper->instructions,
        ]);

        if (isset($validated['questions'])) {
            $syncData = [];
            foreach ($validated['questions'] as $q) {
                $syncData[$q['id']] = [
                    'marks' => $q['marks'] ?? null,
                    'sort_order' => $q['sort_order'] ?? 0
                ];
            }
            $paper->questions()->sync($syncData);
        }

        return response()->json($paper->load(['questions' => function($q) {
            $q->with(['options', 'subject', 'topic'])->orderBy('paper_question.sort_order');
        }]));
    }

    public function download(Request $request, $id)
    {
        // Simple manual token verification for browser downloads
        $token = $request->query('token');
        if (!$token) abort(401);

        $paper = Paper::with(['questions' => function($q) {
            $q->with(['options', 'subject', 'topic'])->orderBy('paper_question.sort_order');
        }])->findOrFail($id);
        
        $config = [
            'institution_name' => $request->query('institution_name', 'EXAMGEN ACADEMY'),
            'time_allowed' => $request->query('time_allowed', $paper->duration ?? '3 Hours'),
            'instructions' => $request->query('instructions', $paper->instructions ?? 'Answer all questions.'),
            'watermark' => $request->query('watermark', ''),
        ];

        // Override marks with pivot values if present
        $paper->questions->each(function($q) {
            if ($q->pivot->marks !== null) {
                $q->marks = $q->pivot->marks;
            }
        });

        $data = [
            'paper' => $paper,
            'config' => $config,
            'mcqs' => $paper->questions->filter(fn($q) => $q->type === 'MCQ'),
            'subjectives' => $paper->questions->filter(fn($q) => $q->type === 'Subjective'),
        ];
        
        $pdf = Pdf::loadView('pdf.paper', $data);
        
        return $pdf->download($paper->title . '.pdf');
    }

    public function downloadAnswerKey(Request $request, $id)
    {
        $token = $request->query('token');
        if (!$token) abort(401);

        $paper = Paper::with(['questions.options', 'questions.subject', 'questions.topic'])->findOrFail($id);
        
        $config = [
            'institution_name' => $request->query('institution_name', 'EXAMGEN ACADEMY'),
        ];

        $data = [
            'paper' => $paper,
            'config' => $config,
            'mcqs' => $paper->questions->filter(fn($q) => $q->type === 'MCQ'),
            'subjectives' => $paper->questions->filter(fn($q) => $q->type === 'Subjective'),
        ];
        
        $pdf = Pdf::loadView('pdf.answer_key', $data);
        
        return $pdf->download($paper->title . '_Answer_Key.pdf');
    }
}
