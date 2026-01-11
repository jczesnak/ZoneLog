<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{

    public function up()
{
    Schema::table('loans', function (Blueprint $table) {
        // 1. Usuwamy stary klucz obcy (zabezpieczenie sprzętu)
        // Nazwa klucza to zazwyczaj: tabela_kolumna_foreign
        $table->dropForeign(['equipment_id']);
        
        // 2. Zmieniamy nazwę kolumny na location_id
        // (Wymaga biblioteki doctrine/dbal, jeśli jej nie masz, Laravel może poprosić o instalację.
        // Jeśli wywali błąd o braku biblioteki, zrobimy to inaczej - patrz niżej).
        $table->renameColumn('equipment_id', 'location_id');

        // 3. Tworzymy nowy klucz obcy do tabeli locations
        $table->foreign('location_id')->references('id')->on('locations')->onDelete('cascade');
    });
}

public function down()
{
    Schema::table('loans', function (Blueprint $table) {
        $table->dropForeign(['location_id']);
        $table->renameColumn('location_id', 'equipment_id');
        $table->foreign('equipment_id')->references('id')->on('equipment');
    });
}
};
