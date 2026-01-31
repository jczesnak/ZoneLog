<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;
use App\Models\User;
use App\Models\Equipment;
use App\Models\Location;
use App\Models\Loan;
use App\Models\LocationLog; 

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. UŻYTKOWNIK (Twoje konto do testów)
        $user = User::create([
            'name' => 'Jan Kowalski',
            'email' => 'user@email.com',
            'password' => Hash::make('123'),
            'role' => 'user',
        ]);

        // 2. ADMIN (Konto wykładowcy/twoje)
        $admin = User::create([
            'name' => 'Administrator',
            'email' => 'admin@email.com',
            'password' => Hash::make('123'),
            'role' => 'admin',
        ]);

        // 3. RANDOMOWI UŻYTKOWNICY (Eksploratorzy)

        $explorers = [];
        for ($i = 1; $i <= 3; $i++) {
            $explorers[$i] = User::create([
                'name' => "Eksplorator $i",
                'email' => "random$i@email.com",
                'password' => Hash::make('123'),
                'role' => 'user',
            ]);
        }

        // 4. SPRZĘT URBEXOWY
        $equipmentsData = [
            [
                'name' => 'Latarka Taktyczna',
                'description' => 'Mocna latarka LED 2000lm, zasięg 500m. Niezbędna do piwnic.',
                'weight_kg' => 0.4,
                'image_path' => 'equipment/latarka.jpg',
                'status' => 'available'
            ],
            [
                'name' => 'Kamera GoPro Hero',
                'description' => 'Kamera sportowa 4K ze stabilizacją do nagrywania wejść.',
                'weight_kg' => 0.15,
                'image_path' => 'equipment/kamera.jpg',
                'status' => 'available'
            ],
            [
                'name' => 'Plecak Taktyczny 40L',
                'description' => 'Wytrzymały plecak w kamuflażu na sprzęt i prowiant.',
                'weight_kg' => 1.2,
                'image_path' => 'equipment/plecak.jpg',
                'status' => 'available'
            ],
            [
                'name' => 'Maska Przeciwgazowa GP-5',
                'description' => 'Klasyczna maska z filtrem. Konieczna w zapylonych tunelach.',
                'weight_kg' => 0.9,
                'image_path' => 'equipment/maska.jpg',
                'status' => 'available'
            ],
            [
                'name' => 'Licznik Geigera',
                'description' => 'Dozymetr osobisty. Wykrywa promieniowanie Beta i Gamma.',
                'weight_kg' => 0.3,
                'image_path' => 'equipment/geiger.jpg',
                'status' => 'available'
            ],
            [
                'name' => 'Dron DJI Mini',
                'description' => 'Mały dron do zwiadu terenu z powietrza przed wejściem.',
                'weight_kg' => 0.25,
                'image_path' => 'equipment/dron.jpg',
                'status' => 'available'
            ]
        ];

        $createdEquipments = [];
        foreach ($equipmentsData as $data) {
            $createdEquipments[] = Equipment::create($data);
        }

        // 5. LOKACJE
        $locationsData = [
            [
                'name' => 'Szpital Psychiatryczny Zofiówka',
                'description' => 'Opuszczony kompleks w Otwocku. Mroczny klimat w nocy.',
                'image_path' => 'locations/szpital.jpeg',
                'latitude' => 52.1122,
                'longitude' => 21.3901,
                'status' => 'approved'
            ],
            [
                'name' => 'Stara Fabryka Porcelany',
                'description' => 'Ruiny fabryki z XIX wieku. Zachowane piece i kominy.',
                'image_path' => 'locations/fabryka.jpg',
                'latitude' => 50.2547,
                'longitude' => 19.0150,
                'status' => 'approved'
            ],
            [
                'name' => 'Opuszczony Lunapark',
                'description' => 'Zardzewiałe karuzele i diabelski młyn. Idealne do zdjęć.',
                'image_path' => 'locations/lunapark.jpg',
                'latitude' => 54.4000,
                'longitude' => 18.6000,
                'status' => 'approved'
            ],
            [
                'name' => 'Bunkier Przeciwatomowy',
                'description' => 'Podziemny kompleks z czasów zimnej wojny. Zalane korytarze.',
                'image_path' => 'locations/bunkier.jpg',
                'latitude' => 53.0100,
                'longitude' => 14.9000,
                'status' => 'approved'
            ],
            [
                'name' => 'Zajezdnia Lokomotyw',
                'description' => 'Cmentarzysko starych pociągów i wagonów towarowych.',
                'image_path' => 'locations/pociagi.jpg',
                'latitude' => 51.1000,
                'longitude' => 17.0300,
                'status' => 'approved'
            ]
        ];

        $createdLocations = [];
        foreach ($locationsData as $data) {
            $createdLocations[] = Location::create(array_merge($data, ['user_id' => $admin->id]));
        }

        $eqToRent = $createdEquipments[0]; 
        $locToRent = $createdLocations[0]; 

        Loan::create([
            'user_id' => $user->id,
            'location_id' => $locToRent->id,
            'equipment_id' => $eqToRent->id,
            'start_date' => Carbon::now()->addDay(),
            'end_date' => Carbon::now()->addDays(2),
            'notes' => 'Nocna eksploracja oddziału zakaźnego. Potrzebne mocne światło.',
            'status' => 'active'
        ]);

        $eqToRent->update(['status' => 'rented']);

        // Wpis Eksploratora 1
        $log1 = LocationLog::create([
            'location_id' => $locToRent->id,
            'user_id' => $explorers[1]->id, 
            'content' => 'Byłem w tym szpitalu. Czegoś się przestraszyłem. Zgubiłem buta.',
            'created_at' => Carbon::now()->subDays(2), 
        ]);

        // Wpis Eksploratora 2 (Odpowiedź)
        $log2 = LocationLog::create([
            'location_id' => $locToRent->id,
            'user_id' => $explorers[2]->id, 
            'content' => 'Byłem. Znalazłem buta. Śmierdział.',
            'created_at' => Carbon::now()->subDay(), 
        ]);

        $this->command->info('Seedowanie zakończone! Baza wypełniona, w szpitalu toczy się dyskusja o bucie.');
    }
}
