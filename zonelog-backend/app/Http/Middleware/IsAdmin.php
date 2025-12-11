<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Auth;

class IsAdmin
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Sprawdzamy czy zalogowany I czy rola to admin
        if (Auth::check() && Auth::user()->role === 'admin') {
            return $next($request);
        }

        // Jeśli nie - zwracamy błąd 403
        return response()->json(['message' => 'Odmowa dostępu. Tylko dla Admina.'], 403);
    }
}