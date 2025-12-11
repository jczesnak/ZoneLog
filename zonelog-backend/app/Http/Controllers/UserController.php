<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;

class UserController extends Controller
{
    // Pobieranie listy użytkowników (z SFWP)
    public function index(Request $request)
    {
        $query = User::query();

        // 1. WYSZUKIWANIE (Search) - filtrujemy po nazwie lub emailu
        if ($request->has('search') && $request->search != '') {
            $searchTerm = $request->search;
            $query->where(function($q) use ($searchTerm) {
                // Używamy 'ilike' dla PostgreSQL (case-insensitive)
                $q->where('name', 'ilike', "%{$searchTerm}%")
                  ->orWhere('email', 'ilike', "%{$searchTerm}%");
            });
        }

        // 2. SORTOWANIE (Sort)
        $sortColumn = $request->get('sort_by', 'created_at');
        $sortDirection = $request->get('sort_dir', 'desc');
        
        // Zabezpieczenie przed sortowaniem po nieistniejących kolumnach
        if (in_array($sortColumn, ['id', 'name', 'email', 'role', 'created_at'])) {
            $query->orderBy($sortColumn, $sortDirection);
        }

        // 3. PAGINACJA (Pagination) - 10 wyników na stronę
        $users = $query->paginate(10);

        return response()->json($users);
    }

    // Usuwanie użytkownika
    public function destroy($id)
    {
        $user = User::findOrFail($id);
        
        // Zabezpieczenie: Admin nie może usunąć samego siebie
        if ($user->id === auth()->id()) {
            return response()->json(['message' => 'Nie możesz usunąć własnego konta.'], 400);
        }

        $user->delete();

        return response()->json(['message' => 'Użytkownik usunięty.']);
    }


    // Aktualizacja użytkownika (PUT /api/users/{id})
    public function update(Request $request, $id)
    {
        $user = User::findOrFail($id);

        // Walidacja
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            // Ważne: unique:tabela,kolumna,id_do_zignorowania
            'email' => 'required|email|unique:users,email,'.$user->id,
            'role'  => 'required|in:admin,user', // Tylko te dwie role
        ]);

        $user->update([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'role' => $validated['role'],
        ]);

        return response()->json(['message' => 'Dane zaktualizowane.', 'user' => $user]);
    }
}