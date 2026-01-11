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
            'location_id' => 'nullable|required_without:equipment_id|exists:locations,id',
            'equipment_id' => 'nullable|required_without:location_id|exists:equipment,id',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'notes' => 'nullable|string'
        ]);

        // Logika sprawdzania dostępności
        $targetColumn = $request->equipment_id ? 'equipment_id' : 'location_id';
        $targetId = $request->equipment_id ?? $request->location_id;

        $isTaken = Loan::where($targetColumn, $targetId)
            ->whereIn('status', ['pending', 'active'])
            ->where(function ($q) use ($request) {
                $q->whereBetween('start_date', [$request->start_date, $request->end_date])
                  ->orWhereBetween('end_date', [$request->start_date, $request->end_date]);
            })
            ->exists();

        if ($isTaken) {
            return response()->json(['message' => 'Termin zajęty dla wybranego zasobu'], 409);
        }

        $loan = Loan::create([
        'user_id' => Auth::id(),
        'location_id' => $request->location_id,
        'equipment_id' => $request->equipment_id,
        'start_date' => $request->start_date,
        'end_date' => $request->end_date,
        'notes' => $request->notes,
        'status' => 'pending' // Wniosek oczekuje
    ]);

    // --- NOWA CZĘŚĆ: ZABLOKUJ SPRZĘT ---
    // Jeśli to sprzęt, zmieniamy jego status, żeby nikt inny go nie wziął
    if ($request->equipment_id) {
        $equipment = \App\Models\Equipment::find($request->equipment_id);
        if ($equipment) {
            $equipment->status = 'rented'; // Zmieniamy status na 'wypożyczony'
            $equipment->save();
        }
    }

    return response()->json($loan, 201);
    }

    // 2. Moje wypożyczenia (User) - NAPRAWIONE WITH
    public function index()
    {
        $loans = Loan::where('user_id', Auth::id())
            ->with(['location', 'equipment']) // <--- Dodano equipment
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($loans);
    }

    // 3. Anulowanie (User)
  public function destroy($id)
{
    $loan = Loan::findOrFail($id);
    
    if ($loan->user_id !== Auth::id() && Auth::user()->role !== 'admin') {
        return response()->json(['message' => 'Brak dostępu'], 403);
    }

    // --- NOWA CZĘŚĆ: ZWOLNIJ SPRZĘT PRZY USUWANIU ---
    if ($loan->equipment_id) {
        $equipment = \App\Models\Equipment::find($loan->equipment_id);
        if ($equipment) {
            $equipment->status = 'available';
            $equipment->save();
        }
    }

    $loan->delete();
    return response()->json(['message' => 'Usunięto']);
}
    // --- DLA ADMINA ---

    // 4. Wszystkie wypożyczenia (Admin) - NAPRAWIONE WITH
    public function indexAdmin()
    {
        $loans = Loan::with(['user', 'location', 'equipment']) // <--- Dodano equipment
            ->orderBy('created_at', 'desc')
            ->get();
        return response()->json($loans);
    }

    // 5. Zmiana statusu (Admin)
   public function changeStatus(Request $request, $id)
{
    $request->validate(['status' => 'required']);
    
    $loan = Loan::with('equipment')->findOrFail($id); // Załaduj relację equipment
    $loan->status = $request->status;

    // Logika zwrotu sprzętu do bazy
    if ($loan->equipment_id) {
        $equipment = $loan->equipment;

        // Jeśli sprzęt wraca (returned) LUB wniosek odrzucono (rejected)
        if ($request->status === 'returned' || $request->status === 'rejected') {
            $equipment->status = 'available';
            $loan->returned_at = now(); // Ustaw datę zwrotu
        } 
        // Jeśli wniosek zaakceptowano (active), upewnij się, że jest rented
        elseif ($request->status === 'active') {
            $equipment->status = 'rented';
        }
        
        $equipment->save();
    }

    $loan->save();

    return response()->json(['message' => 'Status zmieniony', 'status' => $loan->status]);
}
}