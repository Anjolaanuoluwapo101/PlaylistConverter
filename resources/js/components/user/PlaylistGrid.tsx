import { Playlist as PlaylistType } from '@/types/index';
import React from 'react';
import PlaylistCard from './PlaylistCard';

interface PlaylistGridProps {
  playlists: PlaylistType[];
  platform: string;
  selectedPlaylists: string[];
  onSelectPlaylist: (playlistId: string) => void;
  onViewPlaylist: (playlistId: string) => void;
  onDeletePlaylist?: (playlistId: string) => void;
  onSettingsPlaylist?: (playlist: PlaylistType) => void;
}

const PlaylistGrid: React.FC<PlaylistGridProps> = ({ playlists, platform, selectedPlaylists, onSelectPlaylist, onViewPlaylist, onDeletePlaylist, onSettingsPlaylist }) => (
  <ul className="divide-y divide-border border-y border-border">
    {playlists.map((playlist, index) => (
      <PlaylistCard
        key={`${playlist.id}-${index}`}
        playlist={playlist}
        platform={platform}
        isSelected={selectedPlaylists.includes(playlist.id)}
        onSelect={onSelectPlaylist}
        onView={onViewPlaylist}
        onDelete={onDeletePlaylist}
        onSettings={onSettingsPlaylist}
      />
    ))}
  </ul>
);

export default PlaylistGrid;
