<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AiAuditLog;
use Illuminate\Http\Request;

class AiAuditController extends Controller
{
    public function index()
    {
        return response()->json(AiAuditLog::with('user')->latest()->paginate(20));
    }

    public function stats()
    {
        return response()->json([
            'total' => AiAuditLog::count(),
            'success' => AiAuditLog::where('status', 'success')->count(),
            'failed' => AiAuditLog::where('status', 'failed')->count(),
            'providers' => AiAuditLog::select('provider', \DB::raw('count(*) as count'))
                ->groupBy('provider')
                ->get(),
        ]);
    }
}
