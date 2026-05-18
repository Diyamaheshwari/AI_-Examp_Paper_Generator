<?php

namespace Database\Seeders;

use App\Models\Question;
use App\Models\Option;
use App\Models\Subject;
use App\Models\Topic;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create an admin user for testing
        User::updateOrCreate(
            ['email' => 'admin@examsaas.com'],
            [
                'name' => 'Admin User',
                'password' => Hash::make('password123'),
            ]
        );

        // Seed some subjects and topics
        $data = [
            'Mathematics' => ['Calculus', 'Algebra', 'Geometry', 'Trigonometry', 'Statistics'],
            'Physics' => ['Mechanics', 'Thermodynamics', 'Electromagnetism', 'Optics', 'Nuclear Physics'],
            'Chemistry' => ['Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry', 'Analytical Chemistry'],
            'Computer Science' => ['Data Structures', 'Algorithms', 'Operating Systems', 'Databases', 'Networking'],
            'Biology' => ['Cell Biology', 'Genetics', 'Evolution', 'Ecology', 'Physiology'],
        ];

        foreach ($data as $subjectName => $topics) {
            $subject = Subject::create(['name' => $subjectName]);
            foreach ($topics as $topicName) {
                $topic = Topic::create([
                    'subject_id' => $subject->id,
                    'name' => $topicName
                ]);

                // Create 3 sample questions for each topic
                $difficulties = ['Easy', 'Medium', 'Hard'];
                foreach ($difficulties as $difficulty) {
                    $question = Question::create([
                        'subject_id' => $subject->id,
                        'topic_id' => $topic->id,
                        'type' => 'MCQ',
                        'difficulty' => $difficulty,
                        'content' => "What is a fundamental concept in {$topicName}? (Sample {$difficulty} MCQ)",
                        'explanation' => "This is a detailed explanation for the sample {$difficulty} question in {$topicName}.",
                        'marks' => $difficulty === 'Hard' ? 5 : ($difficulty === 'Medium' ? 3 : 1),
                    ]);

                    // Create 4 options for the MCQ
                    for ($i = 1; $i <= 4; $i++) {
                        Option::create([
                            'question_id' => $question->id,
                            'content' => "Option {$i} for {$topicName} {$difficulty} question",
                            'is_correct' => $i === 1, // Let's assume option 1 is always correct for sample data
                        ]);
                    }

                    // Create 1 Subjective question
                    Question::create([
                        'subject_id' => $subject->id,
                        'topic_id' => $topic->id,
                        'type' => 'Subjective',
                        'difficulty' => $difficulty,
                        'content' => "Explain the core principles of {$topicName} in detail. (Sample {$difficulty} Subjective)",
                        'explanation' => "Detailed marking scheme and model answer for {$topicName} {$difficulty} subjective question.",
                        'marks' => $difficulty === 'Hard' ? 10 : ($difficulty === 'Medium' ? 7 : 5),
                    ]);
                }
            }
        }
    }
}
