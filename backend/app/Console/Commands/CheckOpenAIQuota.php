<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class CheckOpenAIQuota extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'openai:check-quota';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Check OpenAI API quota and usage status';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Checking OpenAI API quota status...');
        
        $apiKey = config('services.openai.key');
        
        if (!$apiKey) {
            $this->error('OpenAI API key not configured');
            return 1;
        }

        $this->line('API Key: ' . substr($apiKey, 0, 20) . '...');

        // Test API access
        $response = Http::withToken($apiKey)
            ->post('https://api.openai.com/v1/chat/completions', [
                'model' => 'gpt-3.5-turbo',
                'messages' => [
                    ['role' => 'user', 'content' => 'quota check']
                ],
                'max_tokens' => 5
            ]);

        if ($response->successful()) {
            $this->info('✅ API Status: ACTIVE');
            $this->info('✅ Quota Status: AVAILABLE');
            $content = $response->json()['choices'][0]['message']['content'];
            $this->line('Response: ' . $content);
            
            // Log successful check
            Log::info('OpenAI quota check: Available');
            return 0;
        } else {
            $errorData = $response->json();
            $this->error('❌ API Status: ERROR');
            $this->error('Status Code: ' . $response->status());
            
            if (isset($errorData['error']['code'])) {
                switch ($errorData['error']['code']) {
                    case 'insufficient_quota':
                        $this->error('❌ Quota Status: EXHAUSTED');
                        $this->error('Message: ' . $errorData['error']['message']);
                        Log::error('OpenAI quota check: Exhausted - ' . $errorData['error']['message']);
                        break;
                    case 'invalid_api_key':
                        $this->error('❌ API Key: INVALID');
                        $this->error('Message: ' . $errorData['error']['message']);
                        Log::error('OpenAI quota check: Invalid API key');
                        break;
                    default:
                        $this->error('❌ Error: ' . $errorData['error']['message']);
                        Log::error('OpenAI quota check: ' . $errorData['error']['message']);
                }
            }
            
            return 1;
        }
    }
}
