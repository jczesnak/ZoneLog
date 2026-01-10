<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Location;
use App\Models\LocationLog;

class LocationLogController extends Controller
{
    // Pobierz logi dla danej lokacji
    public function index($locationId)
    {
        $logs = LocationLog::where('location_id', $locationId)
            ->with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json($logs);
    }

    // Dodaj nowy wpis
    public function store(Request $request, $locationId)
    {
        $request->validate([
            'content' => 'required|string|max:1000',
        ]);

        $location = Location::findOrFail($locationId);

        $log = LocationLog::create([
            'location_id' => $location->id,
            'user_id' => $request->user()->id,
            'content' => $request->content,
        ]);

        return response()->json($log->load('user'), 201);
    }

    public function destroy(Request $request, $id)
    {
        $log = LocationLog::findOrFail($id);

        // Czy to autor wpisu?
        if ($log->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Odmowa dostępu. Nie jesteś autorem.'], 403);
        }

        $log->delete();

        return response()->json(['message' => 'Wpis usunięty.']);
    }
}
