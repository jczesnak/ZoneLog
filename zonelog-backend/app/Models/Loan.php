<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Loan extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'location_id', // <--- ZMIANA Z equipment_id
        'start_date',
        'end_date',
        'status',
        'notes',
        'returned_at'
    ];

    protected $casts = [
        'start_date' => 'datetime',
        'end_date' => 'datetime',
        'returned_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    // Teraz to jest oficjalna, poprawna relacja
    public function location()
    {
        return $this->belongsTo(Location::class);
    }
}