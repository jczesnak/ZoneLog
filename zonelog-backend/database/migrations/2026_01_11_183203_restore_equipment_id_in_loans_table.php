<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('loans', function (Blueprint $table) {
            // 1. Przywracamy equipment_id (jako nullable, bo może to być wypożyczenie sali)
            $table->foreignId('equipment_id')->nullable()->after('user_id')->constrained('equipment')->onDelete('cascade');
            
            // 2. Zmieniamy location_id na nullable (bo może to być wypożyczenie sprzętu)
            $table->unsignedBigInteger('location_id')->nullable()->change();
        });
    }

    public function down()
    {
        Schema::table('loans', function (Blueprint $table) {
            $table->dropForeign(['equipment_id']);
            $table->dropColumn('equipment_id');
            // Nie możemy łatwo cofnąć nullable dla location_id, jeśli są tam nulle, więc zostawiamy
        });
    }
};