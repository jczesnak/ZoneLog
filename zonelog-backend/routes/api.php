<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\PasswordResetController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [PasswordResetController::class, 'sendResetLink']);
Route::post('/reset-password', [PasswordResetController::class, 'resetPassword']);

Route::get('/public/locations', [LocationController::class, 'publicIndex']);

//dla zalogowanych (Auth)
Route::middleware('auth:api')->group(function () {
    
    Route::get('/locations', [LocationController::class, 'index']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/my-locations', [LocationController::class, 'myLocations']);
    Route::get('/locations/{id}', [LocationController::class, 'show']);
    Route::post('/locations', [LocationController::class, 'store']);
    Route::post('/locations/{id}', [LocationController::class, 'update']); 
    Route::delete('/locations/{id}', [LocationController::class, 'destroy']);
    Route::post('/profile', [AuthController::class, 'updateProfile']);
    

    //Dla admina
    Route::middleware('is_admin')->group(function () {
        Route::get('/users', [UserController::class, 'index']);      
        Route::delete('/users/{id}', [UserController::class, 'destroy']);
        Route::put('/users/{id}', [UserController::class, 'update']);
        Route::patch('/locations/{id}/status', [LocationController::class, 'changeStatus']);

    
    });

});