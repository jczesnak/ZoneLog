<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject; //JWT Import

use Illuminate\Auth\Notifications\ResetPassword; // <--- Import 1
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
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // 3. Wymagane metody JWT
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