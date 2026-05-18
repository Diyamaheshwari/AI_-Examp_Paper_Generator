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
        }
        .meta {
            width: 100%;
            margin-top: 10px;
        }
        .meta td {
            font-weight: bold;
        }
        .section {
            margin-bottom: 30px;
        }
        .section-title {
            font-weight: bold;
            text-transform: uppercase;
            border-bottom: 1px solid #ccc;
            padding-bottom: 5px;
            margin-bottom: 15px;
        }
        .question {
            margin-bottom: 20px;
            clear: both;
        }
        .question-num {
            float: left;
            width: 30px;
            font-weight: bold;
        }
        .question-text {
            float: left;
            width: 580px;
        }
        .question-marks {
            float: right;
            width: 60px;
            text-align: right;
            font-style: italic;
        }
        .options {
            padding-left: 30px;
            margin-top: 5px;
            width: 100%;
        }
        .option-item {
            width: 48%;
            display: inline-block;
            margin-bottom: 5px;
        }
        .footer {
            text-align: center;
            margin-top: 50px;
            border-top: 1px solid #eee;
            padding-top: 10px;
            font-size: 12px;
        }
        .clearfix::after {
            content: "";
            clear: both;
            display: table;
        }
        .watermark {
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%) rotate(-45deg);
            font-size: 80px;
            color: rgba(0, 0, 0, 0.05);
            z-index: -1000;
            white-space: nowrap;
            text-transform: uppercase;
            font-weight: bold;
            pointer-events: none;
        }
    </style>
</head>
<body>
    @if(!empty($config['watermark']))
        <div class="watermark">{{ $config['watermark'] }}</div>
    @endif
    <div class="header">
        <div class="institution">{{ $config['institution_name'] }}</div>
        <div class="title">{{ $paper->title }}</div>
        <table class="meta">
            <tr>
                <td width="50%">Subject: {{ $paper->questions->first()->subject->name ?? 'N/A' }}</td>
                <td width="50%" align="right">Total Marks: {{ $paper->questions->sum('marks') }}</td>
            </tr>
            <tr>
                <td>Time Allowed: {{ $config['time_allowed'] }}</td>
                <td align="right">Format: {{ $paper->total_questions }} Questions</td>
            </tr>
        </table>
    </div>

    <p style="font-style: italic; margin-bottom: 20px;">Instructions: {{ $config['instructions'] }}</p>

    @if($mcqs->count() > 0)
        <div class="section">
            <div class="section-title">Section A: Multiple Choice Questions ({{ $mcqs->sum('marks') }} Marks)</div>
            @foreach($mcqs as $index => $q)
                <div class="question clearfix">
                    <div class="question-num">{{ $index + 1 }}.</div>
                    <div class="question-text">{{ $q->content }}</div>
                    <div class="question-marks">[{{ $q->marks }}]</div>
                    <div class="options">
                        @foreach($q->options as $oIndex => $option)
                            <div class="option-item">
                                ({{ chr(97 + $oIndex) }}) {{ $option->content }}
                            </div>
                        @endforeach
                    </div>
                </div>
            @endforeach
        </div>
    @endif

    @if($subjectives->count() > 0)
        <div class="section">
            <div class="section-title">Section B: Theory / Subjective Questions</div>
            @foreach($subjectives as $index => $q)
                <div class="question clearfix">
                    <div class="question-num">{{ $mcqs->count() + $index + 1 }}.</div>
                    <div class="question-text">{{ $q->content }}</div>
                    <div class="question-marks">[{{ $q->marks }}]</div>
                </div>
            @endforeach
        </div>
    @endif

    <div class="footer">
        --- End of Question Paper ---
    </div>
</body>
</html>
