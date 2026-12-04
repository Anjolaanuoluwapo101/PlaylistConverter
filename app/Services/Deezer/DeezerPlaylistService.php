<?php

namespace App\Services\Deezer;

use App\Models\User;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use App\Services\Deezer\DeezerAuthService;
use App\Services\Deezer\DeezerSettingsTrait;

class DeezerPlaylistService
{
    use DeezerSettingsTrait;

    private string $baseUrl = 'https://api.deezer.com';

    public function __construct(
        private DeezerAuthService $authService
    ) {
    }

    public function isConnected($user): bool
    {
        return $user->hasDeezerToken();
    }

    public function getUserPlaylists(
        User $user,
        ?int $limit = 20,
        ?int $offset = null,
        ?string $sortBy = null,
        ?string $order = null
    ): array {
        if ($limit === null) {
            throw new \Exception('Pagination parameters are required.');
        }

        $token = $this->authService->getValidToken($user);
        $offset = $offset ?? 0;

        $response = Http::get("{$this->baseUrl}/user/me/playlists", [
            'access_token' => $token,
            'limit' => min($limit, 50),
            'index' => $offset,
        ]);

        if ($response->failed()) {
            throw new \Exception('Failed to fetch Deezer playlists');
        }

        $data = $response->json();
        $items = array_map(fn($p) => [
            'id' => (string) $p['id'],
            'name' => $p['title'],
            'track_count' => $p['nb_tracks'] ?? 0,
            'images' => [['url' => $p['picture_big'] ?? $p['picture'] ?? null]],
        ], $data['data'] ?? []);

        if ($sortBy !== null) {
            $sorted = collect($items)->sortBy(function ($playlist) use ($sortBy) {
                switch ($sortBy) {
                    case 'name':
                        return strtolower($playlist['name']);
                    case 'tracks':
                        return $playlist['track_count'] ?? 0;
                    case 'date':
                    default:
                        return $playlist['id'];
                }
            }, SORT_REGULAR, $order === 'desc');

            $items = $sorted->values()->all();
        }

        $total = $data['total'] ?? count($items);

        return [
            'items' => $items,
            'total' => $total,
            'limit' => $limit,
            'offset' => $offset,
            'has_more' => ($offset + $limit) < $total,
            'has_previous' => $offset > 0,
            'next_offset' => ($offset + $limit) < $total ? $offset + $limit : null,
            'prev_offset' => $offset > 0 ? max(0, $offset - $limit) : null,
        ];
    }

    public function getPlaylistTracks(
        string $playlistId,
        User $user,
        ?int $limit = 20,
        ?int $offset = null,
        ?string $sortBy = null,
        ?string $order = null
    ): array {
        if ($limit === null) {
            throw new \Exception('Pagination parameters are required.');
        }

        $token = $this->authService->getValidToken($user);
        $offset = $offset ?? 0;

        $response = Http::get("{$this->baseUrl}/playlist/{$playlistId}/tracks", [
            'access_token' => $token,
            'limit' => min($limit, 100),
            'index' => $offset,
        ]);

        if ($response->failed()) {
            throw new \Exception('Failed to fetch Deezer playlist tracks');
        }

        $data = $response->json();

        $processedItems = [];
        foreach ($data['data'] ?? [] as $track) {
            $processedItems[] = [
                'id' => (string) $track['id'],
                'title' => $track['title'],
                'artist' => $track['artist']['name'] ?? 'Unknown',
                'album' => $track['album']['title'] ?? null,
                'duration_ms' => isset($track['duration']) ? $track['duration'] * 1000 : null,
                'image_url' => $track['album']['cover_medium'] ?? null,
            ];
        }

        if ($sortBy !== null) {
            $sorted = collect($processedItems)->sortBy(function ($track) use ($sortBy) {
                switch ($sortBy) {
                    case 'title':
                        return strtolower($track['title']);
                    case 'artist':
                        return strtolower($track['artist']);
                    case 'duration':
                        return $track['duration_ms'] ?? 0;
                    case 'date':
                    default:
                        return 0;
                }
            }, SORT_REGULAR, $order === 'desc');

            $sorted = $sorted->values()->all();
        } else {
            $sorted = $processedItems;
        }

        $total = $data['total'] ?? count($processedItems);

        return [
            'items' => $sorted,
            'total' => $total,
            'limit' => $limit,
            'offset' => $offset,
            'has_more' => ($offset + $limit) < $total,
            'has_previous' => $offset > 0,
            'next_offset' => ($offset + $limit) < $total ? $offset + $limit : null,
            'prev_offset' => $offset > 0 ? max(0, $offset - $limit) : null,
        ];
    }

    public function createPlaylist(User $user, string $name, string $description = ''): array
    {
        $token = $this->authService->getValidToken($user);

        $response = Http::post("{$this->baseUrl}/user/me/playlists", [
            'title' => $name,
            'access_token' => $token,
        ]);

        if ($response->failed()) {
            throw new \Exception('Failed to create Deezer playlist');
        }

        $data = $response->json();

        // Deezer's create endpoint only returns {"id": ...}; fetch full playlist to match Spotify's return shape.
        $playlistId = $data['id'] ?? null;
        if (!$playlistId) {
            throw new \Exception('Deezer did not return a playlist id');
        }

        $playlistResponse = Http::get("{$this->baseUrl}/playlist/{$playlistId}", [
            'access_token' => $token,
        ]);

        return $playlistResponse->successful()
            ? $playlistResponse->json()
            : ['id' => $playlistId, 'title' => $name];
    }

    public function addTracksToPlaylist(string $playlistId, array $trackIds, User $user): void
    {
        $token = $this->authService->getValidToken($user);

        // Deezer allows a comma-separated list of track ids per request.
        $chunks = array_chunk($trackIds, 100);

        foreach ($chunks as $chunk) {
            $response = Http::post("{$this->baseUrl}/playlist/{$playlistId}/tracks", [
                'songs' => implode(',', $chunk),
                'access_token' => $token,
            ]);

            if ($response->failed()) {
                throw new \Exception('Failed to add tracks to Deezer playlist');
            }
        }
    }

    public function searchTrack(string $artist, string $title, User $user): ?array
    {
        try {
            $cleanTitle = $this->cleanTitle($title);
            $token = $this->authService->getValidToken($user);
            $query = "$cleanTitle $artist";

            $response = Http::get("{$this->baseUrl}/search", [
                'q' => $query,
                'access_token' => $token,
                'limit' => 5,
            ]);

            if ($response->failed()) {
                return null;
            }

            $data = $response->json();

            if (empty($data['data'])) {
                return null;
            }

            $results = [];
            foreach ($data['data'] as $item) {
                $results[] = [
                    'id' => (string) $item['id'],
                    'uri' => (string) $item['id'],
                    'title' => $item['title'],
                    'artist' => $item['artist']['name'] ?? 'Unknown',
                ];
            }

            return $results;
        } catch (\Exception $e) {
            return null;
        }
    }

    private function cleanTitle(string $title): string
    {
        $title = preg_replace('/\([^)]*\)/', '', $title);
        $title = preg_replace('/\[[^\]]*\]/', '', $title);
        $title = preg_replace('/\{[^}]*\}/', '', $title);
        $title = preg_replace('/[^a-zA-Z\s\'-]/', '', $title);
        $title = preg_replace('/\s+/', ' ', trim($title));

        return trim($title);
    }

    public function removeTrackFromPlaylist(string $playlistId, string $trackId, User $user): bool
    {
        try {
            $token = $this->authService->getValidToken($user);

            $response = Http::delete("{$this->baseUrl}/playlist/{$playlistId}/tracks", [
                'songs' => $trackId,
                'access_token' => $token,
            ]);

            return $response->successful();
        } catch (\Exception $e) {
            return false;
        }
    }

    public function getPlaylistById(string $playlistId, User $user): ?array
    {
        try {
            $token = $this->authService->getValidToken($user);

            $response = Http::get("{$this->baseUrl}/playlist/{$playlistId}", [
                'access_token' => $token,
            ]);

            if ($response->failed()) {
                return null;
            }

            $playlist = $response->json();
            $tracks = $this->getPlaylistTracks($playlistId, $user);

            return [
                'id' => $playlistId,
                'name' => $playlist['title'] ?? '',
                'description' => '',
                'image_url' => $playlist['picture_big'] ?? $playlist['picture'] ?? null,
                'tracks' => $tracks,
            ];
        } catch (\Exception $e) {
            return null;
        }
    }

    public function deletePlaylist(string $playlistId, User $user): bool
    {
        try {
            $token = $this->authService->getValidToken($user);

            $response = Http::delete("{$this->baseUrl}/playlist/{$playlistId}", [
                'access_token' => $token,
            ]);

            return $response->successful();
        } catch (\Exception $e) {
            return false;
        }
    }
}
