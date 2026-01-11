<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Loan;
use Illuminate\Support\Facades\Auth;

class LoanController extends Controller
{
    // --- DLA UŻYTKOWNIKA ---

    // 1. Zapisz nowe wypożyczenie (Create)
public function store(Request $request)
    {
        $request->validate([
            'location_id' => 'required|exists:locations,id', // Sprawdzamy czy lokacja istnieje
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'notes' => 'nullable|string'
        ]);

        // Sprawdzenie dostępności (szukamy po location_id)
        $isTaken = Loan::where('location_id', $request->location_id)
            ->whereIn('status', ['pending', 'active'])
            ->where(function ($q) use ($request) {
                $q->whereBetween('start_date', [$request->start_date, $request->end_date])
                  ->orWhereBetween('end_date', [$request->start_date, $request->end_date]);
            })
            ->exists();

        if ($isTaken) {
            return response()->json(['message' => 'Termin zajęty'], 409);
        }

        $loan = Loan::create([
            'user_id' => Auth::id(),
            'location_id' => $request->location_id, // <--- Teraz wprost location_id
            'start_date' => $request->start_date,
            'end_date' => $request->end_date,
            'notes' => $request->notes,
            'status' => 'pending'
        ]);

        return response()->json($loan, 201);
    }

    // 2. Moje wypożyczenia (Read - User)
    public function index()
    {
        $loans = Loan::where('user_id', Auth::id())
            ->with('location') // Pobieramy dane lokacji
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($loans);
    }

    // 3. Anulowanie (Delete - User)
    public function destroy($id)
    {
        $loan = Loan::findOrFail($id);
        
        // Sprawdź czy to user jest właścicielem LUB czy to admin
        if ($loan->user_id !== Auth::id() && Auth::user()->role !== 'admin') {
            return response()->json(['message' => 'Brak dostępu'], 403);
        }

        $loan->delete();
        return response()->json(['message' => 'Usunięto']);
    }

    // --- DLA ADMINA ---

    // 4. Wszystkie wypożyczenia (Read - Admin)
    public function indexAdmin()
    {
        $loans = Loan::with(['user', 'location'])
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($loans);
    }

    // 5. Zmiana statusu (Update - Admin)
    public function changeStatus(Request $request, $id)
    {
        $request->validate(['status' => 'required']);
        
        $loan = Loan::findOrFail($id);
        $loan->status = $request->status;
        $loan->save();

        return response()->json(['message' => 'Status zmieniony', 'status' => $loan->status]);
    }
}