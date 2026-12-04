<?php

namespace App\Services\Deezer;

use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Exception;

trait DeezerSettingsTrait
{
    /**
     * Update playlist name (Deezer only exposes a combined "title" field for name).
     */
    public function updatePlaylistName(string $playlistId, string $name, User $user): bool
    {
        try {
            $token = $this->authService->getValidToken($user);

            $response = Http::post("{$this->baseUrl}/playlist/{$playlistId}", [
                'title' => $name,
                'access_token' => $token,
            ]);

            if (!$response->successful()) {
                throw new Exception('Failed to update Deezer playlist name. Status: ' . $response->status());
            }

            return true;
        } catch (Exception $e) {
            Log::error('Error updating Deezer playlist name', [
                'user_id' => $user->id,
                'playlist_id' => $playlistId,
                'error' => $e->getMessage(),
            ]);
            throw new Exception('Error updating Deezer playlist name: ' . $e->getMessage());
        }
    }

    /**
     * Deezer's public API has no playlist description field.
     */
    public function updatePlaylistDescription(string $playlistId, string $description, User $user): bool
    {
        Log::warning('Deezer does not support playlist descriptions; ignoring update', [
            'user_id' => $user->id,
            'playlist_id' => $playlistId,
        ]);

        return false;
    }

    public function updatePlaylistSettings(string $playlistId, array $settings, User $user): bool
    {
        try {
            $token = $this->authService->getValidToken($user);
            $updateData = ['access_token' => $token];

            if (isset($settings['name'])) {
                $updateData['title'] = $settings['name'];
            }

            if (isset($settings['public'])) {
                $updateData['public'] = (bool) $settings['public'] ? 'true' : 'false';
            }

            if (count($updateData) === 1) {
                // Nothing supported to update besides access_token.
                return true;
            }

            $response = Http::post("{$this->baseUrl}/playlist/{$playlistId}", $updateData);

            if (!$response->successful()) {
                throw new Exception('Failed to update Deezer playlist settings. Status: ' . $response->status());
            }

            return true;
        } catch (Exception $e) {
            Log::error('Error updating Deezer playlist settings', [
                'user_id' => $user->id,
                'playlist_id' => $playlistId,
                'error' => $e->getMessage(),
            ]);
            throw new Exception('Error updating Deezer playlist settings: ' . $e->getMessage());
        }
    }

    public function getPlaylistSettings(string $playlistId, User $user): ?array
    {
        try {
            $token = $this->authService->getValidToken($user);

            $response = Http::get("{$this->baseUrl}/playlist/{$playlistId}", [
                'access_token' => $token,
            ]);

            if (!$response->successful()) {
                return null;
            }

            $data = $response->json();

            return [
                'name' => $data['title'] ?? '',
                'description' => '',
                'public' => $data['public'] ?? false,
                'collaborative' => $data['collaborative'] ?? false,
                'cover_image' => $data['picture_big'] ?? $data['picture'] ?? null,
            ];
        } catch (Exception $e) {
            Log::error('Error fetching Deezer playlist settings', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    /**
     * Deezer's public API doesn't support uploading a custom playlist cover.
     */
    public function updatePlaylistCover(string $playlistId, string $image, User $user): bool
    {
        Log::warning('Deezer does not support custom playlist cover uploads; ignoring update', [
            'user_id' => $user->id,
            'playlist_id' => $playlistId,
        ]);

        return false;
    }
}
