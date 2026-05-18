<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Question;
use Illuminate\Http\Request;

class QuestionController extends Controller
{
    public function index()
    {
        return response()->json(Question::with(['subject', 'topic', 'options'])->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'subject_id' => 'required|exists:subjects,id',
            'topic_id' => 'required|exists:topics,id',
            'type' => 'required|in:MCQ,Subjective',
            'difficulty' => 'required|in:Easy,Medium,Hard',
            'content' => 'required|string',
            'marks' => 'required|integer',
            'options' => 'required_if:type,MCQ|array',
        ]);

        $question = Question::create($validated);

        if ($request->type === 'MCQ' && $request->has('options')) {
            foreach ($request->options as $opt) {
                $question->options()->create([
                    'content' => $opt['content'],
                    'is_correct' => $opt['is_correct'] ?? false,
                ]);
            }
        }

        return response()->json($question->load('options'), 201);
    }

    public function show(string $id)
    {
        return response()->json(Question::with(['subject', 'topic', 'options'])->findOrFail($id));
    }

    public function update(Request $request, string $id)
    {
        $question = Question::findOrFail($id);
        
        $validated = $request->validate([
            'subject_id' => 'exists:subjects,id',
            'topic_id' => 'exists:topics,id',
            'type' => 'in:MCQ,Subjective',
            'difficulty' => 'in:Easy,Medium,Hard',
            'content' => 'string',
            'marks' => 'integer',
            'options' => 'array',
        ]);

        $question->update($validated);

        if ($question->type === 'MCQ' && $request->has('options')) {
            // Only sync if it's an MCQ and options are provided
            $question->options()->delete();
            foreach ($request->options as $opt) {
                if (!empty($opt['content'])) {
                    $question->options()->create([
                        'content' => $opt['content'],
                        'is_correct' => $opt['is_correct'] ?? false,
                    ]);
                }
            }
        } elseif ($question->type === 'Subjective') {
            // Clear options if it's a subjective question
            $question->options()->delete();
        }

        return response()->json($question->load('options'));
    }

    public function destroy(string $id)
    {
        Question::findOrFail($id)->delete();
        return response()->json(null, 204);
    }
}
