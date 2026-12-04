<?php

namespace App\Services\Deezer;

use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class DeezerAuthService
{
    private string $appId;
    private string $appSecret;
    private string $redirectUri;
    private string $authorizeUrl = 'https://connect.deezer.com/oauth/auth.php';
    private string $tokenUrl = 'https://connect.deezer.com/oauth/access_token.php';

    public function __construct()
    {
        $this->appId = config('services.deezer.client_id');
        $this->appSecret = config('services.deezer.client_secret');
        $this->redirectUri = config('services.deezer.redirect');
    }

    public function getAuthorizationUrl(): string
    {
        // offline_access requests a non-expiring token; Deezer has no refresh_token grant.
        $perms = [
            'basic_access',
            'email',
            'manage_library',
            'offline_access',
        ];

        $query = http_build_query([
            'app_id' => $this->appId,
            'redirect_uri' => $this->redirectUri,
            'perms' => implode(',', $perms),
        ]);

        return "{$this->authorizeUrl}?{$query}";
    }

    public function handleCallback(string $code): array
    {
        $response = Http::get($this->tokenUrl, [
            'app_id' => $this->appId,
            'secret' => $this->appSecret,
            'code' => $code,
            'output' => 'json',
        ]);

        if ($response->failed()) {
            Log::error('Failed to get Deezer access token', [
                'status' => $response->status(),
                'response' => $response->body(),
            ]);
            throw new \Exception('Failed to get Deezer access token');
        }

        $data = $response->json();

        if (empty($data['access_token'])) {
            Log::error('Deezer token exchange returned no access token', [
                'response' => $response->body(),
            ]);
            throw new \Exception('Failed to get Deezer access token');
        }

        return [
            'access_token' => $data['access_token'],
            // Deezer doesn't issue refresh tokens; offline_access tokens don't expire.
            'refresh_token' => null,
            'expires_at' => null,
        ];
    }

    public function getValidToken(User $user): string
    {
        if (!$user->deezer_access_token) {
            throw new \Exception('Deezer not connected');
        }

        return $user->deezer_access_token;
    }
}
