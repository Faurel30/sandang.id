<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class SocialAuthController extends Controller
{
    public function redirect(string $provider): RedirectResponse
    {
        $clientId = (string) config("services.{$provider}.client_id");
        $clientSecret = (string) config("services.{$provider}.client_secret");

        if ($clientId === '' || $clientSecret === '') {
            $label = ucfirst($provider);

            return redirect()
                ->route('login')
                ->with(
                    'error',
                    "Login {$label} memerlukan konfigurasi ".strtoupper($provider)."_CLIENT_ID dan ".strtoupper($provider)."_CLIENT_SECRET di file .env."
                );
        }

        try {
            return Socialite::driver($provider)->redirect();
        } catch (Throwable) {
            $label = ucfirst($provider);

            return redirect()
                ->route('login')
                ->with('error', "Driver OAuth {$label} belum tersedia. Pastikan konfigurasi provider sudah lengkap.");
        }
    }

    public function callback(string $provider): RedirectResponse
    {
        try {
            $socialUser = Socialite::driver($provider)->user();
        } catch (Throwable) {
            return redirect()
                ->route('login')
                ->with('error', 'Autentikasi '.ucfirst($provider).' dibatalkan atau gagal. Silakan coba lagi.');
        }

        $email = $socialUser->getEmail();
        if (! $email) {
            return redirect()
                ->route('login')
                ->with('error', 'Akun '.ucfirst($provider).' tidak membagikan alamat email.');
        }

        $user = User::updateOrCreate(
            ['email' => $email],
            [
                'name' => $socialUser->getName() ?: Str::before($email, '@'),
                'password' => Hash::make(Str::random(32)),
                'role' => 'customer',
                'email_verified_at' => now(),
            ]
        );

        Auth::login($user, remember: true);
        request()->session()->regenerate();

        return redirect()->intended(route('home'));
    }
}
