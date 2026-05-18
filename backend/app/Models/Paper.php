<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Paper extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 'title', 'duration', 'instructions', 'total_marks', 'total_questions', 'configuration'
    ];

    protected $casts = [
        'configuration' => 'array',
    ];

    public function questions()
    {
        return $this->belongsToMany(Question::class)
                    ->withPivot('marks', 'sort_order')
                    ->withTimestamps();
    }
}
