@echo off
title ZONE_LOG SETUP
color 0A

:: 1. Ustawienie folderu startowego (niezbedne)
cd /d "%~dp0"

echo --- INSTALACJA ZONE_LOG ---
echo.

:: 2. Pobranie hasla do bazy
set /p DB_PASS="Podaj haslo do Postgresa: "

:: 3. BACKEND
echo.
echo [1/2] Instalacja Backend...
cd zonelog-backend

:: Kopiowanie .env
copy .env.example .env >nul

:: Wpisanie hasla i ustawien do .env (uzywajac PHP)
php -r "$c = file_get_contents('.env'); $c = preg_replace('/^#?\s*DB_CONNECTION=.*$/m', 'DB_CONNECTION=pgsql', $c); $c = preg_replace('/^#?\s*DB_PORT=.*$/m', 'DB_PORT=5432', $c); $c = preg_replace('/^#?\s*DB_DATABASE=.*$/m', 'DB_DATABASE=zonelog', $c); $c = preg_replace('/^#?\s*DB_USERNAME=.*$/m', 'DB_USERNAME=postgres', $c); $c = preg_replace('/^#?\s*DB_PASSWORD=.*$/m', 'DB_PASSWORD=%DB_PASS%', $c); file_put_contents('.env', $c);"

:: Utworzenie bazy danych (jesli nie istnieje)
php -r "try { $pdo = new PDO('pgsql:host=127.0.0.1;port=5432;dbname=postgres', 'postgres', '%DB_PASS%'); $pdo->exec('CREATE DATABASE zonelog'); } catch (PDOException $e) {}"

:: Instalacja i konfiguracja Laravel
call composer install 
call php artisan key:generate
call php artisan jwt:secret --force
call php artisan storage:link >nul 2>&1
call php artisan migrate:fresh --seed --force

:: 4. FRONTEND
echo.
echo [2/2] Instalacja Frontend...
cd ../zonelog-frontend

:: Instalacja Angulara
call npm install

echo.
echo --- GOTOWE! ---
pause