<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Subject;
use App\Models\Topic;

class SubjectTopicSeeder extends Seeder
{
    public function run(): void
    {
        // Create Subjects
        $subjects = [
            ['name' => 'Mathematics'],
            ['name' => 'Physics'],
            ['name' => 'Chemistry'],
            ['name' => 'Biology'],
            ['name' => 'Computer Science'],
            ['name' => 'English'],
            ['name' => 'History'],
            ['name' => 'Geography']
        ];

        foreach ($subjects as $subjectData) {
            $subject = Subject::create($subjectData);
            
            // Create Topics for each subject
            $topics = $this->getTopicsForSubject($subject->name);
            foreach ($topics as $topicName) {
                Topic::create([
                    'subject_id' => $subject->id,
                    'name' => $topicName
                ]);
            }
        }

        $this->command->info('Subjects and topics created successfully!');
    }

    private function getTopicsForSubject($subjectName): array
    {
        return match($subjectName) {
            'Mathematics' => [
                'Algebra', 'Calculus', 'Geometry', 'Trigonometry', 
                'Statistics', 'Probability', 'Number Theory', 'Linear Algebra'
            ],
            'Physics' => [
                'Mechanics', 'Thermodynamics', 'Electromagnetism', 
                'Optics', 'Modern Physics', 'Quantum Mechanics', 'Nuclear Physics'
            ],
            'Chemistry' => [
                'Organic Chemistry', 'Inorganic Chemistry', 'Physical Chemistry',
                'Analytical Chemistry', 'Biochemistry', 'Nuclear Chemistry'
            ],
            'Biology' => [
                'Cell Biology', 'Genetics', 'Ecology', 'Evolution',
                'Human Anatomy', 'Physiology', 'Microbiology', 'Botany', 'Zoology'
            ],
            'Computer Science' => [
                'Programming Fundamentals', 'Data Structures', 'Algorithms',
                'Database Systems', 'Web Development', 'Machine Learning', 'AI', 'Cybersecurity'
            ],
            'English' => [
                'Grammar', 'Literature', 'Writing Skills', 'Poetry',
                'Drama', 'Fiction', 'Non-Fiction', 'Communication'
            ],
            'History' => [
                'Ancient History', 'Medieval History', 'Modern History',
                'World Wars', 'Cold War', 'Civilizations', 'Revolutions'
            ],
            'Geography' => [
                'Physical Geography', 'Human Geography', 'Climatology',
                'Cartography', 'Economic Geography', 'Political Geography'
            ]
        ];
    }
}
