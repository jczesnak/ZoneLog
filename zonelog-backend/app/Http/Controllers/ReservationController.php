<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Reservation;
use Illuminate\Support\Facades\Auth;

class ReservationController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'location_id' => 'required|exists:locations,id',
            'start_date'   => 'required|date|after_or_equal:today',
            'end_date'     => 'required|date|after:start_date',
            'notes'        => 'nullable|string'
        ]);

        // Sprawdzamy, czy termin nie koliduje z inną rezerwacją dla tej lokacji
        $exists = Reservation::where('location_id', $request->location_id)
            ->where(function ($query) use ($request) {
                $query->whereBetween('start_date', [$request->start_date, $request->end_date])
                      ->orWhereBetween('end_date', [$request->start_date, $request->end_date])
                      ->orWhere(function ($q) use ($request) {
                          $q->where('start_date', '<', $request->start_date)
                            ->where('end_date', '>', $request->end_date);
                      });
            })
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'Ten termin jest już zajęty.'], 409);
        }

        $reservation = Reservation::create([
            'user_id'     => Auth::id(),
            'location_id' => $request->location_id,
            'start_date'  => $request->start_date,
            'end_date'    => $request->end_date,
            'notes'       => $request->notes
        ]);

        return response()->json([
            'message' => 'Rezerwacja została pomyślnie utworzona!',
            'reservation' => $reservation
        ], 201);
    }
}