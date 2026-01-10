<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\PasswordResetController;
use App\Http\Controllers\ReservationController;
use App\Http\Controllers\EquipmentController;
use App\Http\Controllers\LocationLogController; // <--- 1. NOWY IMPORT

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

    // --- 2. NOWE TRASY: Dziennik Wypraw (Logi) ---
    Route::get('/locations/{id}/logs', [LocationLogController::class, 'index']);
    Route::delete('/logs/{id}', [App\Http\Controllers\LocationLogController::class, 'destroy']);
    Route::post('/locations/{id}/logs', [LocationLogController::class, 'store']);
    // ---------------------------------------------

    // Dla admina
    Route::middleware('is_admin')->group(function () {
        // Użytkownicy
        Route::get('/users', [UserController::class, 'index']);
        Route::delete('/users/{id}', [UserController::class, 'destroy']);
        Route::put('/users/{id}', [UserController::class, 'update']);

        // Statusy Lokacji
        Route::patch('/locations/{id}/status', [LocationController::class, 'changeStatus']);

        // --- CRUD SPRZĘTU (EQUIPMENT) ---
        Route::get('/equipment', [EquipmentController::class, 'index']);
        Route::get('/equipment/{id}', [EquipmentController::class, 'show']);
        Route::post('/equipment', [EquipmentController::class, 'store']);
        Route::post('/equipment/{id}', [EquipmentController::class, 'update']); // POST zamiast PUT dla zdjęć
        Route::delete('/equipment/{id}', [EquipmentController::class, 'destroy']);
        Route::patch('/equipment/{id}/status', [EquipmentController::class, 'changeStatus']);
    });

});
