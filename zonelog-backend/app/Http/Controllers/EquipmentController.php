<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Equipment;
use Illuminate\Support\Facades\Storage;

class EquipmentController extends Controller
{
    // POBIERZ WSZYSTKIE (Dla Admina)
    public function index(Request $request)
        {
            $query = Equipment::query();

            // 1. Wyszukiwanie (Search)
            if ($request->has('search') && $request->search != '') {
                $search = $request->search;
                $query->where(function($q) use ($search) {
                    $q->where('name', 'like', "%{$search}%")
                      ->orWhere('description', 'like', "%{$search}%");
                });
            }
            // 2. Sortowanie
            $sortColumn = $request->get('sort_by', 'created_at'); // domyślnie data
            $sortDirection = $request->get('sort_dir', 'desc');   // domyślnie malejąco

            // Zabezpieczenie przed sortowaniem po nieistniejących kolumnach
            $allowedSorts = ['id', 'name', 'weight_kg', 'status', 'created_at'];
            if (in_array($sortColumn, $allowedSorts)) {
                $query->orderBy($sortColumn, $sortDirection);
            } else {
                $query->orderBy('created_at', 'desc');
            }

            // 3. Paginacja (np. 10 na stronę - tak jak w Userach)
            $equipment = $query->paginate(10);

            return response()->json($equipment);
        }

    // DODAJ NOWY SPRZĘT
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'weight_kg' => 'nullable|numeric|between:0,9999.99',
            'image' => 'nullable|image|max:10240', // Max 10MB
        ]);

        $path = null;
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('equipment', 'public');
        }

        $equipment = Equipment::create([
            'name' => $validated['name'],
            'description' => $validated['description'] ?? '',
            'weight_kg' => $validated['weight_kg'],
            'image_path' => $path,
            'status' => 'available', // Domyślny status
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Sprzęt dodany pomyślnie.',
            'data' => $equipment
        ], 201);
    }

    // POBIERZ POJEDYNCZY (Do edycji)
    public function show($id)
    {
        $equipment = Equipment::findOrFail($id);
        return response()->json(['status' => 'success', 'data' => $equipment]);
    }

    // AKTUALIZUJ
public function update(Request $request, $id)
    {
        $equipment = Equipment::findOrFail($id);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'weight_kg' => 'nullable|numeric',
            'status' => 'nullable|in:available,maintenance,rented',
            'image' => 'nullable|image|max:10240',
            'remove_image' => 'nullable|boolean',
        ]);

        if ($request->boolean('remove_image')) {
            if ($equipment->image_path) {
                Storage::disk('public')->delete($equipment->image_path);
            }
            $equipment->image_path = null;
        }

        if ($request->hasFile('image')) {
            if ($equipment->image_path) {
                Storage::disk('public')->delete($equipment->image_path);
            }
            $path = $request->file('image')->store('equipment', 'public');
            $equipment->image_path = $path;
        }

        $equipment->fill($request->only(['name', 'description', 'weight_kg', 'status']));
        $equipment->save();

        return response()->json(['status' => 'success', 'data' => $equipment]);
    }

    // USUŃ
    public function destroy($id)
    {
        $equipment = Equipment::findOrFail($id);

        if ($equipment->image_path) {
            Storage::disk('public')->delete($equipment->image_path);
        }

        $equipment->delete();

        return response()->json(['status' => 'success', 'message' => 'Sprzęt usunięty.']);
    }

    // SZYBKA ZMIANA STATUSU (Dla przycisków w tabeli)
    public function changeStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:available,maintenance,rented'
        ]);

        $equipment = Equipment::findOrFail($id);
        $equipment->status = $request->status;
        $equipment->save();

        return response()->json(['message' => 'Status zmieniony.', 'status' => $equipment->status]);
    }
}
