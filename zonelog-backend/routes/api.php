<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\ReservationController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [PasswordResetController::class, 'sendResetLink']);
Route::post('/reset-password', [PasswordResetController::class, 'resetPassword']);

Route::get('/public/locations', [LocationController::class, 'publicIndex']);

// Trasy chronione (Dla zalogowanych)
Route::middleware('auth:api')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/profile', [AuthController::class, 'updateProfile']);
    
    // Rezerwacje
    Route::post('/reservations', [ReservationController::class, 'store']);

    // --- OBSŁUGA 2FA ---
    Route::post('/2fa/generate', [AuthController::class, 'generate2FA']); // Krok 1: Pobierz obrazek
    Route::post('/2fa/enable', [AuthController::class, 'enable2FA']);     // Krok 2: Potwierdź kodem
    Route::post('/2fa/disable', [AuthController::class, 'disable2FA']);   // Wyłącz (z hasłem)
    // -------------------

    // Lokacje
    Route::get('/locations', [LocationController::class, 'index']);
    Route::get('/my-locations', [LocationController::class, 'myLocations']);
    Route::get('/locations/{id}', [LocationController::class, 'show']);
    Route::post('/locations', [LocationController::class, 'store']);
    Route::post('/locations/{id}', [LocationController::class, 'update']);
    Route::delete('/locations/{id}', [LocationController::class, 'destroy']);

    // Dla admina
    Route::middleware('is_admin')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::delete('/users/{id}', [UserController::class, 'destroy']);
        Route::put('/users/{id}', [UserController::class, 'update']);
        Route::patch('/locations/{id}/status', [LocationController::class, 'changeStatus']);
    });

});
