<?php

namespace App\Platform;

use App\Models\User;

interface PlatformInterface
{
    /**
     * Get platform name
     */
    public function getName(): string;

    /**
     * Check if user has connected this platform
     */
    public function isConnected(User $user): bool;

    /**
     * Get user's playlists
     */
    // public function getUserPlaylists(User $user): array;

    /**
     * Get playlist details with tracks
     */
    public function getPlaylistData(string $playlistId, User $user): array;

    /**
     * Get tracks from a playlist
     */
    // public function getPlaylistTracks(string $playlistId, User $user): array;

    /**
     * Create a new playlist
     */
    public function createPlaylist(User $user, string $name, string $description = ''): array;

    /**
     * Delete a playlist
     */
    public function deletePlaylist(string $playlistId, User $user): bool;

    /**
     * Search for a track
     */
    public function searchTrack(string $artist, string $title, User $user): ?array;

    /**
     * Search for tracks (returns unprocessed results)
     */
    public function searchTracks(string $artist, string $title, User $user): ?array;

    /**
     * Add track to playlist
     */
    public function addTrackToPlaylist(string $playlistId, string $trackId, User $user): bool;

    /**
     * Add multiple tracks to playlist (batch)
     */
    public function addTracksToPlaylist(string $playlistId, array $trackIds, User $user): void;

    public function removeTrackFromPlaylist(string $playlistId, string $trackId, User $user): bool;

    public function getPlaylistById(string $playlistId, User $user): ?array;

    /**
     * Get user's playlists
     * @param User $user
     * @param int|null $limit Optional limit for pagination
     * @param int|string|null $offset Offset (Spotify) or pageToken (YouTube)
     */
    public function getUserPlaylists(User $user, ?int $limit = null, $offset = null, ?string $sortBy = null, ?string $order = null): array;

    /**
     * Get tracks from a playlist
     * @param string $playlistId
     * @param User $user
     * @param int|null $limit Optional limit for pagination
     * @param int|string|null $offset Offset (Spotify) or pageToken (YouTube)
     */
    public function getPlaylistTracks(string $playlistId, User $user, ?int $limit = null, $offset = null, ?string $sortBy = null, ?string $order = null): array;


    // Playlist settings methods
    
    /**
     * Update playlist name
     */
    public function updatePlaylistName(string $playlistId, string $name, User $user): bool;

    /**
     * Update playlist description
     */
    public function updatePlaylistDescription(string $playlistId, string $description, User $user): bool;

    /**
     * Update playlist settings (bulk)
     */
    public function updatePlaylistSettings(string $playlistId, array $settings, User $user): bool;

    /**
     * Get playlist settings
     */
    public function getPlaylistSettings(string $playlistId, User $user): ?array;

    /**
     * Update playlist cover image 
     */
    public function updatePlaylistCover(string $playlistId, string $imagePath, User $user): bool;
}