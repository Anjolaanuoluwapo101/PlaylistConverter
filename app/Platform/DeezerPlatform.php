<?php

namespace App\Platform;

use App\Models\User;
use App\Services\Deezer\DeezerPlaylistService;
use App\Services\Deezer\DeezerSearchService;
use App\Exceptions\PlatformException;
use Illuminate\Support\Facades\Log;

class DeezerPlatform implements PlatformInterface
{
    private int $defaultLimit = 20;

    public function __construct(
        private DeezerPlaylistService $playlistService,
        private DeezerSearchService $searchService
    ) {}

    public function getName(): string
    {
        return 'deezer';
    }

    public function isConnected(User $user): bool
    {
        try {
            return $this->playlistService->isConnected($user);
        } catch (\Exception $e) {
            throw new PlatformException(
                'Failed to check Deezer connection',
                'deezer',
                'connection_check',
                $user->id,
                0,
                $e
            );
        }
    }

    public function getUserPlaylists(User $user, ?int $limit = null, $offset = null, ?string $sortBy = null, ?string $order = null): array
    {
        $limit = $limit ?? $this->defaultLimit;

        try {
            $playlists = $this->playlistService->getUserPlaylists($user, $limit, $offset, $sortBy, $order);

            if (!isset($playlists['items']) || !is_array($playlists['items'])) {
                throw new \Exception('Invalid playlist response structure');
            }

            return $playlists;
        } catch (\Exception $e) {
            throw new PlatformException(
                'Failed to fetch Deezer playlists',
                'deezer',
                'get_user_playlists',
                $user->id,
                0,
                $e
            );
        }
    }

    public function getPlaylistData(string $playlistId, User $user): array
    {
        try {
            $playlists = $this->getUserPlaylists($user, 2);
            $playlistInfo = collect($playlists['items'])->firstWhere('id', $playlistId);

            if (!$playlistInfo) {
                throw new PlatformException('Playlist not found', 'deezer', 'get_playlist_data', $user->id);
            }

            $tracks = $this->getPlaylistTracks($playlistId, $user);

            return [
                'id' => $playlistId,
                'name' => $playlistInfo['name'],
                'description' => $playlistInfo['description'] ?? '',
                'image_url' => $playlistInfo['images'][0]['url'] ?? null,
                'tracks' => $tracks,
            ];
        } catch (PlatformException $e) {
            throw $e;
        } catch (\Exception $e) {
            throw new PlatformException(
                'Failed to fetch Deezer playlist data',
                'deezer',
                'get_playlist_data',
                $user->id,
                0,
                $e
            );
        }
    }

    public function getPlaylistTracks(string $playlistId, User $user, ?int $limit = null, $offset = null, ?string $sortBy = null, ?string $order = null): array
    {
        $limit = $limit ?? $this->defaultLimit;

        try {
            return $this->playlistService->getPlaylistTracks($playlistId, $user, $limit, $offset, $sortBy, $order);
        } catch (\Exception $e) {
            throw new PlatformException(
                $e->getMessage(),
                'deezer',
                'get_playlist_tracks',
                $user->id,
                0,
                $e
            );
        }
    }

    public function createPlaylist(User $user, string $name, string $description = ''): array
    {
        try {
            return $this->playlistService->createPlaylist($user, $name, $description);
        } catch (\Exception $e) {
            throw new PlatformException(
                'Failed to create Deezer playlist',
                'deezer',
                'create_playlist',
                $user->id,
                0,
                $e
            );
        }
    }

    public function deletePlaylist(string $playlistId, User $user): bool
    {
        try {
            $success = $this->playlistService->deletePlaylist($playlistId, $user);

            if (!$success) {
                throw new PlatformException('Failed to delete Deezer playlist', 'deezer', 'delete_playlist', $user->id);
            }

            return $success;
        } catch (\Exception $e) {
            throw new PlatformException(
                'Failed to delete Deezer playlist',
                'deezer',
                'delete_playlist',
                $user->id,
                0,
                $e
            );
        }
    }

    public function searchTrack(string $artist, string $title, User $user): ?array
    {
        try {
            $results = $this->playlistService->searchTrack($artist, $title, $user);

            if (empty($results)) {
                throw new PlatformException('No tracks found on Deezer', 'deezer', 'search_track', $user->id);
            }

            $cleanTitle = $this->cleanTitle($title);
            $bestMatch = $this->findBestMatch($results, $artist, $cleanTitle);

            if (!$bestMatch) {
                throw new PlatformException('No suitable match found on Deezer', 'deezer', 'search_track', $user->id);
            }

            return $bestMatch;
        } catch (PlatformException $e) {
            throw $e;
        } catch (\Exception $e) {
            throw new PlatformException(
                'Failed to search track on Deezer',
                'deezer',
                'search_track',
                $user->id,
                0,
                $e
            );
        }
    }

    public function searchTracks(string $artist, string $title, User $user): ?array
    {
        try {
            $results = $this->playlistService->searchTrack($artist, $title, $user);

            return empty($results) ? null : $results;
        } catch (\Exception $e) {
            Log::error('Searching for tracks on Deezer (unprocessed) failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
            ]);
            return null;
        }
    }

    public function addTrackToPlaylist(string $playlistId, string $trackId, User $user): bool
    {
        try {
            $this->playlistService->addTracksToPlaylist($playlistId, [$trackId], $user);
            return true;
        } catch (\Exception $e) {
            Log::error('Adding track to Deezer playlist failed', [
                'playlist_id' => $playlistId,
                'track_id' => $trackId,
                'user_id' => $user->id,
                'error' => $e->getMessage(),
            ]);
            return false;
        }
    }

    public function addTracksToPlaylist(string $playlistId, array $trackIds, User $user): void
    {
        try {
            $this->playlistService->addTracksToPlaylist($playlistId, $trackIds, $user);
        } catch (\Exception $e) {
            throw new PlatformException(
                'Failed to add tracks to Deezer playlist',
                'deezer',
                'add_tracks_to_playlist',
                $user->id,
                0,
                $e
            );
        }
    }

    public function removeTrackFromPlaylist(string $playlistId, string $trackId, User $user): bool
    {
        try {
            $success = $this->playlistService->removeTrackFromPlaylist($playlistId, $trackId, $user);

            if (!$success) {
                throw new PlatformException('Failed to remove track from Deezer playlist', 'deezer', 'remove_track_from_playlist', $user->id);
            }

            return $success;
        } catch (\Exception $e) {
            throw new PlatformException(
                'Failed to remove track from Deezer playlist',
                'deezer',
                'remove_track_from_playlist',
                $user->id,
                0,
                $e
            );
        }
    }

    public function getPlaylistById(string $playlistId, User $user): ?array
    {
        try {
            $playlist = $this->playlistService->getPlaylistById($playlistId, $user);

            if (!$playlist) {
                throw new PlatformException('Deezer playlist not found by ID', 'deezer', 'get_playlist_by_id', $user->id);
            }

            return $playlist;
        } catch (\Exception $e) {
            throw new PlatformException(
                'Failed to fetch Deezer playlist by ID',
                'deezer',
                'get_playlist_by_id',
                $user->id,
                0,
                $e
            );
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

    private function findBestMatch(array $items, string $targetArtist, string $targetTitle): ?array
    {
        $bestMatch = null;
        $bestScore = 0;

        foreach ($items as $item) {
            $itemTitle = strtolower($item['title']);
            $itemArtist = strtolower($item['artist']);

            $targetTitleLower = strtolower($targetTitle);
            $targetArtistLower = strtolower($targetArtist);

            $titleSimilarity = $this->calculateSimilarity($targetTitleLower, $itemTitle);
            $artistSimilarity = $this->calculateSimilarity($targetArtistLower, $itemArtist);

            $score = ($titleSimilarity * 0.7) + ($artistSimilarity * 0.3);

            if ($itemTitle === $targetTitleLower) {
                $score += 20;
            }
            if ($itemArtist === $targetArtistLower) {
                $score += 10;
            }

            if (str_contains($itemTitle, $targetArtistLower) && str_contains($itemTitle, $targetTitleLower)) {
                $score += 15;
            }

            if ($score > $bestScore) {
                $bestScore = $score;
                $bestMatch = $item;
            }
        }

        return $bestScore >= 30 ? $bestMatch : null;
    }

    private function calculateSimilarity(string $str1, string $str2): float
    {
        if (empty($str1) || empty($str2)) {
            return 0.0;
        }

        similar_text($str1, $str2, $percent);
        return (float) $percent;
    }

    public function updatePlaylistName(string $playlistId, string $name, User $user): bool
    {
        return $this->playlistService->updatePlaylistName($playlistId, $name, $user);
    }

    public function updatePlaylistDescription(string $playlistId, string $description, User $user): bool
    {
        return $this->playlistService->updatePlaylistDescription($playlistId, $description, $user);
    }

    public function updatePlaylistSettings(string $playlistId, array $settings, User $user): bool
    {
        return $this->playlistService->updatePlaylistSettings($playlistId, $settings, $user);
    }

    public function getPlaylistSettings(string $playlistId, User $user): ?array
    {
        return $this->playlistService->getPlaylistSettings($playlistId, $user);
    }

    public function updatePlaylistCover(string $playlistId, string $image, User $user): bool
    {
        return $this->playlistService->updatePlaylistCover($playlistId, $image, $user);
    }
}
