<!DOCTYPE html>
<html>
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
    <style>
        body {
            font-family: 'serif';
            font-size: 14px;
            line-height: 1.5;
            color: #1a1a1a;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
            margin-bottom: 30px;
            background: #f9f9f9;
        }
        .institution {
            font-size: 20px;
            font-weight: bold;
            text-transform: uppercase;
        }
        .title {
            font-size: 18px;
            font-weight: bold;
            margin: 10px 0;
            color: #d32f2f;
        }
        .section {
            margin-bottom: 30px;
            page-break-inside: avoid;
        }
        .section-title {
            font-weight: bold;
            text-transform: uppercase;
            border-bottom: 1px solid #ccc;
            padding-bottom: 5px;
            margin-bottom: 15px;
            color: #1976d2;
        }
        .question {
            margin-bottom: 25px;
            padding: 10px;
            border-left: 3px solid #eee;
        }
        .answer-box {
            margin-top: 10px;
            padding: 10px;
            background: #f0f7ff;
            border-radius: 5px;
        }
        .correct-label {
            font-weight: bold;
            color: #2e7d32;
        }
        .explanation {
            margin-top: 8px;
            font-size: 13px;
            color: #555;
            font-style: italic;
        }
        .footer {
            text-align: center;
            margin-top: 50px;
            border-top: 1px solid #eee;
            padding-top: 10px;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="header">
        <div class="institution">{{ $config['institution_name'] }}</div>
        <div class="title">ANSWER KEY & MARKING SCHEME</div>
        <div style="font-weight: bold;">Paper: {{ $paper->title }}</div>
    </div>

    @if($mcqs->count() > 0)
        <div class="section">
            <div class="section-title">Section A: MCQs - Correct Answers</div>
            @foreach($mcqs as $index => $q)
                <div class="question">
                    <strong>Q{{ $index + 1 }}.</strong> {{ $q->content }}
                    <div class="answer-box">
                        @php
                            $correctOption = $q->options->where('is_correct', true)->first();
                            $optionIndex = $q->options->values()->search(fn($opt) => $opt->is_correct === true);
                        @endphp
                        <span class="correct-label">Correct Option: ({{ chr(97 + $optionIndex) }}) {{ $correctOption->content ?? 'N/A' }}</span>
                        @if($q->explanation)
                            <div class="explanation"><strong>Explanation:</strong> {{ $q->explanation }}</div>
                        @endif
                    </div>
                </div>
            @endforeach
        </div>
    @endif

    @if($subjectives->count() > 0)
        <div class="section">
            <div class="section-title">Section B: Subjective Questions - Model Answers</div>
            @foreach($subjectives as $index => $q)
                <div class="question">
                    <strong>Q{{ $mcqs->count() + $index + 1 }}.</strong> {{ $q->content }}
                    <div class="answer-box">
                        <div class="correct-label">Model Answer / Marking Scheme:</div>
                        <div style="margin-top: 5px;">{{ $q->explanation ?: 'Refer to textbook for standard definition.' }}</div>
                        <div style="margin-top: 5px; font-weight: bold;">Maximum Marks: {{ $q->marks }}</div>
                    </div>
                </div>
            @endforeach
        </div>
    @endif

    <div class="footer">
        Confidential - For Teacher Use Only
    </div>
</body>
</html>
