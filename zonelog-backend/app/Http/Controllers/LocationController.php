<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Location;
use Illuminate\Support\Facades\Storage; 

class LocationController extends Controller
{
    public function index()
    {
        $locations = Location::with('user')
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json(['status' => 'success', 'data' => $locations]);
    }

   
    
    public function myLocations(Request $request)
    {
       
        $locations = Location::where('user_id', $request->user()->id)
                             ->orderBy('created_at', 'desc')
                             ->get();

        return response()->json(['status' => 'success', 'data' => $locations]);
    }


    public function store(Request $request)
    {
        // Walidacja
       $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'required|string',
            
          
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            
            'image' => 'nullable|image|max:10240', 
        ], [
          
            'latitude.between' => 'Szerokość geograficzna musi być między -90 a 90.',
            'longitude.between' => 'Długość geograficzna musi być między -180 a 180.',
            'image.max' => 'Zdjęcie jest za duże (max 10MB).',
            'image.image' => 'Plik musi być obrazkiem (JPG, PNG).',
        ]);

      
        $path = null;
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('locations', 'public');
        }

        
        $location = Location::create([
            'user_id'     => $request->user()->id, 
            'name'        => $validated['name'],
            'description' => $validated['description'],
            'latitude'    => $request->latitude,
            'longitude'   => $request->longitude,
            'image_path'  => $path,
            'status'      => 'new',
        ]);

        return response()->json([
            'status' => 'success', 
            'message' => 'Lokalizacja dodana.',
            'data' => $location
        ], 201);
    }

   
    public function show($id)
    {
        $location = Location::findOrFail($id);
        return response()->json(['status' => 'success', 'data' => $location]);
    }


    public function update(Request $request, $id)
    {
        $location = Location::findOrFail($id);
        $user = $request->user();

        if ($location->user_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['message' => 'Brak uprawnień.'], 403);
        }

        // Walidacja
      $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'required|string',
            
          
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
            
            'image' => 'nullable|image|max:10240', 
        ], [
          
            'latitude.between' => 'Szerokość geograficzna musi być między -90 a 90.',
            'longitude.between' => 'Długość geograficzna musi być między -180 a 180.',
            'image.max' => 'Zdjęcie jest za duże (max 10MB).',
            'image.image' => 'Plik musi być obrazkiem (JPG, PNG).',
        ]);

       
        if ($request->hasFile('image')) {
            
            if ($location->image_path) {
                Storage::disk('public')->delete($location->image_path);
            }
            $path = $request->file('image')->store('locations', 'public');
            $location->image_path = $path;
        }

        $location->update($request->only(['name', 'description', 'latitude', 'longitude']));

        return response()->json(['status' => 'success', 'data' => $location]);
    }


    public function destroy(Request $request, $id)
    {
        $location = Location::findOrFail($id);
        $user = $request->user();

        if ($location->user_id !== $user->id && $user->role !== 'admin') {
            return response()->json(['message' => 'Brak uprawnień.'], 403);
        }

        if ($location->image_path) {
            Storage::disk('public')->delete($location->image_path);
        }

        $location->delete();

        return response()->json(['status' => 'success', 'message' => 'Usunięto lokalizację.']);
    }


    public function changeStatus(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:new,approved,rejected' 
        ]);

        $location = Location::findOrFail($id);
        
        
        if ($request->user()->role !== 'admin') {
            return response()->json(['message' => 'Brak uprawnień.'], 403);
        }

        $location->status = $request->status;
        $location->save();

        return response()->json(['message' => 'Status zmieniony.', 'status' => $location->status]);
    }

    public function publicIndex(Request $request)
    {
        
        $query = Location::with('user')->where('status', 'approved');

        if ($request->has('search') && $request->search != '') {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'ilike', "%{$search}%") // ilike to case-insensitive w PostgreSQL
                  ->orWhere('description', 'ilike', "%{$search}%");
            });
        }

        $sort = $request->get('sort', 'newest'); // Domyślnie 'newest'
        switch ($sort) {
            case 'oldest':
                $query->orderBy('created_at', 'asc');
                break;
            case 'alpha_asc':
                $query->orderBy('name', 'asc');
                break;
            case 'alpha_desc':
                $query->orderBy('name', 'desc');
                break;
            case 'newest':
            default:
                $query->orderBy('created_at', 'desc');
                break;
        }

       
        $locations = $query->paginate(9);

        return response()->json($locations);
    }
}