<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Cache; // Ważne: do tymczasowego przechowywania sekretu
use OTPHP\TOTP;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;

class AuthController extends Controller
{
    // Rejestracja użytkownika
    public function register(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|unique:users',
            'password' => 'required|string|min:6',
        ]);

        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'user',
        ]);

        $token = Auth::guard('api')->login($user);

        return response()->json([
            'status' => 'success',
            'message' => 'User created successfully',
            'user' => $user,
            'authorisation' => [
                'token' => $token,
                'type' => 'bearer',
            ]
        ]);
    }

    // Logowanie z obsługą 2FA
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|string|email',
            'password' => 'required|string',
            'code' => 'nullable|string',
        ]);

        $credentials = $request->only('email', 'password');

        if (!Auth::guard('api')->once($credentials)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized',
            ], 401);
        }

        $user = Auth::guard('api')->user();

        // Jeśli użytkownik ma włączone 2FA (posiada sekret w bazie)
        if (!empty($user->two_factor_secret)) {
            // Jeśli frontend nie wysłał kodu, poproś o niego
            if (!$request->has('code') || empty($request->code)) {
                return response()->json([
                    'status' => '2fa_required',
                    'message' => 'Proszę podać kod 2FA',
                ], 403);
            }

            // Weryfikacja kodu
            $otp = TOTP::createFromSecret($user->two_factor_secret);
            if (!$otp->verify($request->code)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Niepoprawny kod 2FA',
                ], 401);
            }
        }

        $token = Auth::guard('api')->login($user);

        return response()->json([
            'status' => 'success',
            'user' => $user,
            'authorisation' => [
                'token' => $token,
                'type' => 'bearer',
            ]
        ]);
    }

    // KROK 1: Generowanie sekretu i obrazka QR (bez zapisu w bazie usera)
    public function generate2FA(Request $request)
    {
        try {
            $user = User::find(Auth::id());

            // Generujemy nowy sekret TOTP
            $otp = TOTP::create();
            $otp->setLabel($user->email);
            $otp->setIssuer('ZoneLog System');

            $secret = $otp->getSecret();

            // Zapisz sekret w Cache na 10 minut.
            // Nie zapisujemy od razu w DB, żeby nie zablokować konta, jeśli user nie dokończy konfiguracji.
            Cache::put('2fa_temp_' . $user->id, $secret, 600);

            // Generowanie obrazka SVG za pomocą BaconQrCode
            $renderer = new ImageRenderer(
                new RendererStyle(200),
                new SvgImageBackEnd()
            );
            $writer = new Writer($renderer);
            $qrCodeSvg = $writer->writeString($otp->getProvisioningUri());

            // Konwersja SVG do Base64 Data URI
            $qrCodeUrl = 'data:image/svg+xml;base64,' . base64_encode($qrCodeSvg);

            return response()->json([
                'status' => 'success',
                'secret' => $secret, // Klucz tekstowy
                'qr_code_url' => $qrCodeUrl // Gotowy obrazek do wyświetlenia w <img>
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Błąd generowania 2FA: ' . $e->getMessage()
            ], 500);
        }
    }

    // KROK 2: Weryfikacja kodu i włączenie 2FA na stałe
    public function enable2FA(Request $request)
    {
        $request->validate(['code' => 'required|string']);

        $user = User::find(Auth::id());

        // Pobierz tymczasowy sekret z Cache
        $tempSecret = Cache::get('2fa_temp_' . $user->id);

        if (!$tempSecret) {
            return response()->json(['status' => 'error', 'message' => 'Sesja konfiguracji wygasła. Spróbuj ponownie.'], 400);
        }

        $otp = TOTP::createFromSecret($tempSecret);

        if ($otp->verify($request->code)) {
            // Kod poprawny -> Zapisujemy sekret w bazie
            $user->two_factor_secret = $tempSecret;
            $user->save();

            // Czyścimy cache
            Cache::forget('2fa_temp_' . $user->id);

            return response()->json([
                'status' => 'success',
                'message' => '2FA zostało pomyślnie aktywowane.',
                'user' => $user // Zwracamy zaktualizowanego usera
            ]);
        }

        return response()->json(['status' => 'error', 'message' => 'Nieprawidłowy kod weryfikacyjny.'], 400);
    }

    // Wyłączanie 2FA (Wymaga hasła)
    public function disable2FA(Request $request)
    {
        $request->validate(['password' => 'required|string']);

        $user = User::find(Auth::id());

        if (!Hash::check($request->password, $user->password)) {
            return response()->json(['status' => 'error', 'message' => 'Nieprawidłowe hasło.'], 400);
        }

        $user->two_factor_secret = null;
        $user->save();

        return response()->json([
            'status' => 'success',
            'message' => '2FA zostało wyłączone.',
            'user' => $user
        ]);
    }

    public function logout()
    {
        Auth::guard('api')->logout();
        return response()->json([
            'status' => 'success',
            'message' => 'Successfully logged out',
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = User::find(Auth::id());

        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|unique:users,email,' . $user->id,
            'avatar' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:5120',
        ]);

        $user->name = $request->name;
        $user->email = $request->email;

        if ($request->hasFile('avatar')) {
            if ($user->avatar_path && Storage::disk('public')->exists($user->avatar_path)) {
                Storage::disk('public')->delete($user->avatar_path);
            }

            $path = $request->file('avatar')->store('avatars', 'public');
            $user->avatar_path = $path;
        }

        $user->save();

        return response()->json([
            'message' => 'Profil zaktualizowany.',
            'user' => $user,
            'avatar_url' => $user->avatar_path ? asset('storage/' . $user->avatar_path) : null
        ]);
    }
}
