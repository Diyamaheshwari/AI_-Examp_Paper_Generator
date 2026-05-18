<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Subject;
use App\Models\Topic;
use App\Models\AiAuditLog;
use App\Services\AIService;

class AiController extends Controller
{
    private $aiService;

    public function __construct(AIService $aiService)
    {
        $this->aiService = $aiService;
    }

    public function generate(Request $request)
    {
        $request->validate([
            'subject_id' => 'required|exists:subjects,id',
            'topic_id' => 'required|exists:topics,id',
            'difficulty' => 'required|in:Easy,Medium,Hard',
            'type' => 'required|in:MCQ,Subjective',
            'count' => 'integer|min:1|max:5'
        ]);

        $subject = Subject::find($request->subject_id);
        $topic = Topic::find($request->topic_id);
        $count = $request->count ?? 1;

        try {
            $result = $this->aiService->generateQuestion(
                $subject->name,
                $topic->name,
                $request->difficulty,
                $request->type,
                $count
            );

            // Log Success
            AiAuditLog::create([
                'user_id' => $request->user()?->id,
                'provider' => $this->aiService->lastProvider ?? 'cache',
                'count' => $count,
                'difficulty' => $request->difficulty,
                'topic' => $topic->name,
                'status' => 'success',
                'request_payload' => json_encode($request->all())
            ]);

            return response()->json($result);

        } catch (\Exception $e) {
            $errorMessage = $e->getMessage();
            
            // Log Failure
            AiAuditLog::create([
                'user_id' => $request->user()?->id,
                'provider' => $this->aiService->lastProvider ?? 'unknown',
                'count' => $count,
                'difficulty' => $request->difficulty,
                'topic' => $topic->name,
                'status' => 'failed',
                'error_message' => $errorMessage,
                'request_payload' => json_encode($request->all())
            ]);
            
            // Provide more user-friendly error messages
            if (strpos($errorMessage, 'API key not configured') !== false) {
                $errorMessage = 'AI service not configured. Please add API keys to your .env file.';
            } elseif (strpos($errorMessage, 'quota') !== false) {
                $errorMessage = 'AI service quota exceeded. Please check your billing details.';
            } elseif (strpos($errorMessage, 'All AI providers') !== false) {
                $errorMessage = 'All AI services are currently unavailable. Please try again later.';
            }

            return response()->json(['error' => $errorMessage], 500);
        }
    }

    public function providers(Request $request)
    {
        try {
            $providers = $this->aiService->getAvailableProviders();
            return response()->json([
                'available_providers' => $providers,
                'total_providers' => count($providers)
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Failed to check AI providers'], 500);
        }
    }
}
