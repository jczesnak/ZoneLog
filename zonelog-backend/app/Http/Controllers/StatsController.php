<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Location;
use App\Models\Loan;
use App\Models\Equipment;
use Illuminate\Support\Facades\DB;

class StatsController extends Controller
{
public function index()
    {
        $usersCount = User::count();
        $locationsCount = Location::count();
        $equipmentCount = Equipment::count();

        // 3. Najpopularniejszy sprzęt (TOP 5)
        $popularEquipment = Loan::select('equipment_id', DB::raw('count(*) as total'))
            ->whereHas('equipment')
            ->groupBy('equipment_id')
            ->orderByDesc('total')
            ->with('equipment')
            ->take(5)
            ->get()
            ->map(function ($item) {
                return [
                    'name' => $item->equipment ? $item->equipment->name : 'Usunięty sprzęt',
                    'count' => $item->total,
                    'image' => $item->equipment ? $item->equipment->image_path : null
                ];
            });

        return response()->json([
            'users_count' => $usersCount,
            'locations_count' => $locationsCount,
            'equipment_count' => $equipmentCount,
            'popular_equipment' => $popularEquipment
        ]);
    }
}
