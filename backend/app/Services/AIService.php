<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AIService
{
    public $lastProvider = null;
    private $providers = ['gemini', 'groq', 'openai'];

    public function generateQuestion($subject, $topic, $difficulty, $type, $count = 1)
    {
        $cacheKey = "ai_q_" . md5("{$subject}_{$topic}_{$difficulty}_{$type}_{$count}");
        
        return \Illuminate\Support\Facades\Cache::remember($cacheKey, 3600, function() use ($subject, $topic, $difficulty, $type, $count) {
            $prompt = $this->buildPrompt($subject, $topic, $difficulty, $type, $count);
            
            // Try each provider until one works
            foreach ($this->providers as $provider) {
                try {
                    $this->lastProvider = $provider;
                    $result = $this->callProvider($provider, $prompt);
                    if ($result) {
                        Log::info("AI question generated using {$provider}");
                        return $result;
                    }
                } catch (\Exception $e) {
                    Log::warning("Provider {$provider} failed: " . $e->getMessage());
                    continue;
                }
            }

            throw new \Exception('All AI providers are currently unavailable');
        });
    }

    private function callProvider($provider, $prompt)
    {
        switch ($provider) {
            case 'gemini':
                return $this->callGemini($prompt);
            case 'groq':
                return $this->callGroq($prompt);
            case 'openai':
                return $this->callOpenAI($prompt);
            default:
                throw new \Exception("Unknown provider: {$provider}");
        }
    }

    private function callGemini($prompt)
    {
        $apiKey = config('services.gemini.key');
        if (!$apiKey) {
            throw new \Exception('Gemini API key not configured');
        }

        $response = Http::withHeaders([
            'Content-Type' => 'application/json',
        ])->post("https://generativelanguage.googleapis.com/v1/models/gemini-pro:generateContent?key={$apiKey}", [
            'contents' => [
                [
                    'parts' => [
                        [
                            'text' => $prompt
                        ]
                    ]
                ]
            ],
            'generationConfig' => [
                'temperature' => 0.7,
                'topK' => 40,
                'topP' => 0.95,
                'maxOutputTokens' => 2048,
            ]
        ]);

        if ($response->failed()) {
            $errorData = $response->json();
            $errorMessage = $errorData['error']['message'] ?? 'Gemini API error';
            throw new \Exception($errorMessage);
        }

        $content = $response->json()['candidates'][0]['content']['parts'][0]['text'];
        return $this->parseResponse($content);
    }

    private function callGroq($prompt)
    {
        $apiKey = config('services.groq.key');
        if (!$apiKey) {
            throw new \Exception('Groq API key not configured');
        }

        $response = Http::withToken($apiKey)
            ->post('https://api.groq.com/openai/v1/chat/completions', [
                'model' => 'llama-3.3-70b-versatile',
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'You are a professional exam paper generator. Always respond in valid JSON format. If asked for multiple questions, return a JSON array.'
                    ],
                    [
                        'role' => 'user',
                        'content' => $prompt
                    ]
                ],
                'response_format' => ['type' => 'json_object'],
                'temperature' => 0.7,
                'max_tokens' => 2048
            ]);

        if ($response->failed()) {
            $errorData = $response->json();
            $errorMessage = $errorData['error']['message'] ?? 'Groq API error';
            throw new \Exception($errorMessage);
        }

        $content = $response->json()['choices'][0]['message']['content'];
        return $this->parseResponse($content);
    }

    private function callOpenAI($prompt)
    {
        $apiKey = config('services.openai.key');
        if (!$apiKey) {
            throw new \Exception('OpenAI API key not configured');
        }

        $response = Http::withToken($apiKey)
            ->post('https://api.openai.com/v1/chat/completions', [
                'model' => 'gpt-3.5-turbo',
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'You are a professional exam paper generator. Always respond in valid JSON format. If asked for multiple questions, return a JSON array inside a data object.'
                    ],
                    [
                        'role' => 'user',
                        'content' => $prompt
                    ]
                ],
                'response_format' => ['type' => 'json_object'],
                'temperature' => 0.7,
                'max_tokens' => 2048
            ]);

        if ($response->failed()) {
            $errorData = $response->json();
            $errorMessage = $errorData['error']['message'] ?? 'OpenAI API error';
            throw new \Exception($errorMessage);
        }

        $content = $response->json()['choices'][0]['message']['content'];
        return $this->parseResponse($content);
    }

    private function buildPrompt($subject, $topic, $difficulty, $type, $count)
    {
        return "As an expert examiner, generate {$count} unique {$difficulty} level examination question(s) for the subject '{$subject}' and topic '{$topic}'. 
        The question type must be '{$type}'. 
        
        If it's an MCQ, provide 4 options and clearly indicate which one is correct.
        If it's Subjective, provide the question and a brief ideal model answer.

        Return the response STRICTLY as a JSON array of objects with the following structure, wrapped in a parent object with a 'data' key:
        {
            \"data\": [
                {
                    \"content\": \"The question text\",
                    \"type\": \"{$type}\",
                    \"difficulty\": \"{$difficulty}\",
                    \"marks\": integer,
                    \"options\": [
                        {\"content\": \"option 1 text\", \"is_correct\": false},
                        ...
                    ] (only if MCQ)
                }
            ]
        }";
    }

    private function parseResponse($content)
    {
        // Try to extract JSON from the response
        $jsonStart = strpos($content, '{');
        $jsonEnd = strrpos($content, '}');
        
        if ($jsonStart !== false && $jsonEnd !== false) {
            $jsonString = substr($content, $jsonStart, $jsonEnd - $jsonStart + 1);
            $result = json_decode($jsonString, true);
            
            if (json_last_error() === JSON_ERROR_NONE) {
                return isset($result['data']) ? $result['data'] : (isset($result[0]) ? $result : [$result]);
            }
        }
        
        // Fallback: try to parse the entire response as JSON
        $result = json_decode($content, true);
        if (json_last_error() === JSON_ERROR_NONE) {
            return isset($result['data']) ? $result['data'] : (isset($result[0]) ? $result : [$result]);
        }
        
        throw new \Exception('Invalid JSON response from AI service');
    }

    public function getAvailableProviders()
    {
        $available = [];
        foreach ($this->providers as $provider) {
            $key = config("services.{$provider}.key");
            if ($key) {
                $available[] = $provider;
            }
        }
        return $available;
    }
}

