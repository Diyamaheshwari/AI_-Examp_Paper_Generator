<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\QuestionController;
use App\Http\Controllers\Api\PaperGeneratorController;
use App\Http\Controllers\Api\DashboardController;

use App\Http\Controllers\Api\AiController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\SubjectController;
use App\Http\Controllers\Api\TopicController;
use App\Http\Controllers\Api\QuotaController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->name('login');
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::apiResource('questions', QuestionController::class);
    Route::apiResource('subjects', SubjectController::class);
    Route::apiResource('topics', TopicController::class);
    Route::post('generate-ai-question', [AiController::class, 'generate']);
    Route::get('ai-providers', [AiController::class, 'providers']);
    Route::post('generate-paper', [PaperGeneratorController::class, 'generate']);
    Route::get('papers', [PaperGeneratorController::class, 'index']);
    Route::get('papers/{id}', [PaperGeneratorController::class, 'show']);
    Route::put('papers/{id}', [PaperGeneratorController::class, 'update']);
    Route::get('stats', [DashboardController::class, 'index']);
    Route::get('quota/check', [QuotaController::class, 'check']);
    Route::get('quota/status', [QuotaController::class, 'status']);

    // AI Audit Routes
    Route::get('ai-logs', [\App\Http\Controllers\Api\AiAuditController::class, 'index']);
    Route::get('ai-stats', [\App\Http\Controllers\Api\AiAuditController::class, 'stats']);
});

Route::get('papers/{id}/download', [PaperGeneratorController::class, 'download']);
Route::get('papers/{id}/answer-key', [PaperGeneratorController::class, 'downloadAnswerKey']);
