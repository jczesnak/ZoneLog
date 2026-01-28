<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;
use App\Models\User;
use App\Models\Equipment;
use App\Models\Location;
use App\Models\Loan;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        //USER TUTAJ
        $user = User::create([
            'name' => 'Jan Kowalski',
            'email' => 'user@email.com',
            'password' => Hash::make('123'),
            'role' => 'user',
        ]);
        //ADMIN TUTAJ
        $admin = User::create([
            'name' => 'Administrator',
            'email' => 'admin@email.com',
            'password' => Hash::make('123'),
            'role' => 'admin',
        ]);

        for ($i = 1; $i <= 3; $i++) {
            User::create([
                'name' => "Random User $i",
                'email' => "random$i@email.com",
                'password' => Hash::make('123'),
                'role' => 'user',
            ]);
        }

        $equipmentsData = [
            [
                'name' => 'Wiertarka Udarowa',
                'description' => 'Profesjonalna wiertarka udarowa Bosch.',
                'weight_kg' => 2.5,
                'image_path' => 'equipment/wiertarka.jpg',
                'status' => 'available'
            ],
            [
                'name' => 'Drabina Aluminiowa',
                'description' => 'Drabina 3-elementowa, wysokość robocza 5m.',
                'weight_kg' => 12.0,
                'image_path' => 'equipment/drabina.jpg',
                'status' => 'available'
            ],
            [
                'name' => 'Młot Wyburzeniowy',
                'description' => 'Ciężki młot do prac rozbiórkowych.',
                'weight_kg' => 15.0,
                'image_path' => 'equipment/mlot.jpg',
                'status' => 'available'
            ]
        ];

        $createdEquipments = [];
        foreach ($equipmentsData as $data) {
            $createdEquipments[] = Equipment::create($data);
        }

        $locationsData = [
            [
                'name' => 'Główne Biuro',
                'description' => 'Sala konferencyjna i open space.',
                'image_path' => 'locations/biuro.jpg',
                'latitude' => 52.2297,
                'longitude' => 21.0122,
                'status' => 'approved'
            ],
            [
                'name' => 'Magazyn Centralny',
                'description' => 'Hala magazynowa z rampą rozładunkową.',
                'image_path' => 'locations/magazyn.jpg',
                'latitude' => 50.0647,
                'longitude' => 19.9450,
                'status' => 'approved'
            ]
        ];

        $createdLocations = [];
        foreach ($locationsData as $data) {
            $createdLocations[] = Location::create(array_merge($data, ['user_id' => $admin->id]));
        }

        $eqToRent = $createdEquipments[0]; // Wiertarka
        $locToRent = $createdLocations[0]; // Biuro

        Loan::create([
            'user_id' => $user->id,
            'location_id' => $locToRent->id,
            'equipment_id' => $eqToRent->id,
            'start_date' => Carbon::now()->addDay(),
            'end_date' => Carbon::now()->addDays(3),
            'notes' => 'Rezerwacja biura wraz z wiertarką do prac remontowych.',
            'status' => 'active'
        ]);

        $eqToRent->update(['status' => 'rented']);

        $this->command->info('Baza danych została zasilona! Utworzono użytkowników, sprzęt, lokacje i aktywną rezerwację.');
    }
}
