<?php

/**
 * OpenAI Quota Monitor
 * 
 * Usage: 
 * 1. Run manually: php monitor_quota.php
 * 2. Set up scheduled task to run every hour/day
 * 3. Check logs for quota status history
 */

require_once 'vendor/autoload.php';

// Bootstrap Laravel
$app = require_once 'bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

echo "🔍 OpenAI Quota Monitor\n";
echo "======================\n";
echo "Time: " . date('Y-m-d H:i:s') . "\n\n";

$apiKey = config('services.openai.key');
$lastStatusFile = storage_path('app/openai_status.json');

// Read last known status
$lastStatus = [];
if (file_exists($lastStatusFile)) {
    $lastStatus = json_decode(file_get_contents($lastStatusFile), true) ?: [];
}

// Check current status
$response = Http::withToken($apiKey)
    ->post('https://api.openai.com/v1/chat/completions', [
        'model' => 'gpt-3.5-turbo',
        'messages' => [
            ['role' => 'user', 'content' => 'status']
        ],
        'max_tokens' => 5
    ]);

$currentStatus = [
    'timestamp' => time(),
    'datetime' => date('Y-m-d H:i:s'),
    'status_code' => $response->status(),
    'available' => $response->successful(),
    'message' => 'Available'
];

if (!$response->successful()) {
    $errorData = $response->json();
    $currentStatus['available'] = false;
    $currentStatus['error_code'] = $errorData['error']['code'] ?? 'unknown';
    $currentStatus['message'] = $errorData['error']['message'] ?? 'Unknown error';
}

// Display status
if ($currentStatus['available']) {
    echo "✅ Status: AVAILABLE\n";
    echo "✅ Quota: SUFFICIENT\n";
} else {
    echo "❌ Status: UNAVAILABLE\n";
    echo "❌ Error: " . $currentStatus['error_code'] . "\n";
    echo "❌ Message: " . $currentStatus['message'] . "\n";
}

// Check if status changed from last check
$statusChanged = false;
if (!empty($lastStatus)) {
    if ($lastStatus['available'] !== $currentStatus['available']) {
        $statusChanged = true;
        echo "\n🔄 STATUS CHANGED!\n";
        echo "Previous: " . ($lastStatus['available'] ? 'AVAILABLE' : 'UNAVAILABLE') . "\n";
        echo "Current: " . ($currentStatus['available'] ? 'AVAILABLE' : 'UNAVAILABLE') . "\n";
        
        // Send notification (you can extend this)
        if ($currentStatus['available'] && !$lastStatus['available']) {
            echo "🎉 Quota has been RESTORED!\n";
            Log::info('OpenAI quota RESTORED - AI Question Generator is now available');
        } elseif (!$currentStatus['available'] && $lastStatus['available']) {
            echo "⚠️  Quota has been EXHAUSTED!\n";
            Log::error('OpenAI quota EXHAUSTED - AI Question Generator unavailable');
        }
    }
} else {
    echo "\n📝 First time checking status\n";
}

// Save current status
file_put_contents($lastStatusFile, json_encode($currentStatus, JSON_PRETTY_PRINT));

// Log the check
Log::info('OpenAI quota check completed', $currentStatus);

echo "\n📊 Monitoring Information:\n";
echo "- Status logged to: storage/logs/laravel.log\n";
echo "- Status saved to: " . $lastStatusFile . "\n";
echo "- Last check: " . $currentStatus['datetime'] . "\n";

if (!$currentStatus['available']) {
    echo "\n💡 To restore service:\n";
    echo "1. Visit: https://platform.openai.com/account/billing\n";
    echo "2. Add credits or upgrade your plan\n";
    echo "3. Wait a few minutes for changes to take effect\n";
    echo "4. Run this script again to verify\n";
}

echo "\n🔄 To set up automatic monitoring:\n";
echo "1. Windows: Create a scheduled task to run: php " . __FILE__ . "\n";
echo "2. Linux/Mac: Add to crontab: 0 */6 * * * cd " . dirname(__FILE__) . " && php " . basename(__FILE__) . "\n";
echo "3. Check logs regularly for status changes\n";
