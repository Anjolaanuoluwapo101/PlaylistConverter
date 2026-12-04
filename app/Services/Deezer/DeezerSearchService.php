<?php

namespace App\Services\Deezer;

class DeezerSearchService
{
    public function __construct(
        private DeezerPlaylistService $playlistService
    ) {}
}
