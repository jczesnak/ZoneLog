<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Loan extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id', 
        'location_id', 
        'equipment_id', 
        'start_date', 
        'end_date', 
        'notes', 
        'status', 
        'returned_at'
    ];

    // Relacja: Wypożyczenie należy do Użytkownika
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Relacja: Wypożyczenie dotyczy Lokacji (może być null)
    public function location()
    {
        return $this->belongsTo(Location::class);
    }

    // Relacja: Wypożyczenie dotyczy Sprzętu (może być null)
    public function equipment()
    {
        return $this->belongsTo(Equipment::class);
    }
}