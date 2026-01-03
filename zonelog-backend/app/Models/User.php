<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Log;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'avatar_path',
        'role',
        'two_factor_secret',
    ];

    // To ukrywa sekret, żeby nikt go nie ukradł z API - TO MUSI ZOSTAĆ
    protected $hidden = [
        'password',
        'remember_token',
        'two_factor_secret',
    ];

    // ✅ DODAJEMY TO: Lista pól, które Laravel ma "dorkleić" do JSONa
    protected $appends = [
        'two_factor_enabled',
        'avatar_url' // Opcjonalnie, wygodne do zdjęć
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // ✅ LOGIKA: Jeśli sekret w bazie istnieje, zwróć TRUE
    public function getTwoFactorEnabledAttribute()
    {
        return !is_null($this->two_factor_secret);
    }

    // ✅ Helper do URL awatara (opcjonalne, ale ułatwia życie w Angularze)
    public function getAvatarUrlAttribute()
    {
        if ($this->avatar_path) {
             return str_starts_with($this->avatar_path, 'http')
                ? $this->avatar_path
                : asset('storage/' . $this->avatar_path);
        }
        return null;
    }

    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [];
    }

    public function sendPasswordResetNotification($token)
    {
        $url = "http://localhost:4200/reset-password?token={$token}&email={$this->email}";

        if (config('mail.default') === 'log') {
            $msg = "\n" .
                   "   ⚡ LINK DO RESETU HASŁA (Kliknij z Ctrl + Click) ⚡   \n" .
                   "==========================================================\n" .
                   "{$url}\n" .
                   "==========================================================\n";

            Log::channel('stderr')->info($msg);
            return;
        }

        $this->notify(new ResetPassword($token));
    }
}
