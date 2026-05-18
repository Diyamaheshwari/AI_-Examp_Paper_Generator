<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AiAuditLog extends Model
{
    protected $fillable = [
        'user_id',
        'provider',
        'count',
        'difficulty',
        'topic',
        'status',
        'prompt_tokens',
        'completion_tokens',
        'request_payload',
        'error_message',
    ];
    
    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
