<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Deezer\DeezerAuthService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class DeezerAuthController extends Controller
{
    public function __construct(
        private DeezerAuthService $deezerAuth
    ) {}

    public function redirect()
    {
        $url = $this->deezerAuth->getAuthorizationUrl();
        return response()->json(['url' => $url]);
    }

    public function callback(Request $request)
    {
        try {
            $code = $request->query('code');

            if (!$code) {
                return response()->json(['error' => 'No authorization code provided'], 400);
            }

            $tokenData = $this->deezerAuth->handleCallback($code);
            Log::info('Deezer token data', $tokenData);

            $user = $request->user();
            $user->update([
                'deezer_access_token' => $tokenData['access_token'],
                'deezer_refresh_token' => $tokenData['refresh_token'],
                'deezer_token_expires_at' => $tokenData['expires_at'],
            ]);

            $frontendUrl = config('app.frontend_url', 'http://localhost:3000');
            return redirect("{$frontendUrl}/dashboard?deezer=connected");

        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    public function status(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'connected' => $user->hasDeezerToken(),
            'expires_at' => $user->deezer_token_expires_at,
        ]);
    }

    public function disconnect(Request $request)
    {
        $user = $request->user();
        $user->update([
            'deezer_access_token' => null,
            'deezer_refresh_token' => null,
            'deezer_token_expires_at' => null,
        ]);

        return response()->json(['message' => 'Deezer disconnected successfully']);
    }
}
