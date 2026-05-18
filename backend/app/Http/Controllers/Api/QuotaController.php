<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class QuotaController extends Controller
{
    public function check(Request $request)
    {
        $apiKey = config('services.openai.key');
        
        if (!$apiKey) {
            return response()->json([
                'status' => 'error',
                'message' => 'OpenAI API key not configured',
                'available' => false
            ], 500);
        }

        // Test API access with minimal request
        $response = Http::withToken($apiKey)
            ->post('https://api.openai.com/v1/chat/completions', [
                'model' => 'gpt-3.5-turbo',
                'messages' => [
                    ['role' => 'user', 'content' => 'quota check']
                ],
                'max_tokens' => 5
            ]);

        $result = [
            'timestamp' => now()->toISOString(),
            'status_code' => $response->status(),
            'available' => $response->successful(),
            'message' => 'Available'
        ];

        if ($response->successful()) {
            $result['message'] = 'API quota is available';
            Log::info('OpenAI quota check via API: Available');
        } else {
            $errorData = $response->json();
            $result['available'] = false;
            $result['error_code'] = $errorData['error']['code'] ?? 'unknown';
            $result['message'] = $errorData['error']['message'] ?? 'Unknown error';
            
            Log::error('OpenAI quota check via API: ' . $result['message']);
        }

        return response()->json($result, $response->successful() ? 200 : $response->status());
    }

    public function status()
    {
        $statusFile = storage_path('app/openai_status.json');
        
        if (!file_exists($statusFile)) {
            return response()->json([
                'message' => 'No status data available. Run the monitor first.'
            ], 404);
        }

        $status = json_decode(file_get_contents($statusFile), true);
        
        return response()->json([
            'last_check' => $status['datetime'] ?? 'Unknown',
            'status' => $status['available'] ? 'available' : 'unavailable',
            'message' => $status['message'] ?? 'Unknown',
            'timestamp' => $status['timestamp'] ?? null
        ]);
    }
}
