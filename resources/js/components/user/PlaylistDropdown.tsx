import { ChevronDown } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

interface Playlist {
  id: string;
  name: string;
  description?: string;
  track_count?: number;
  image_url?: string;
}

interface PlaylistDropdownProps {
  playlists: Playlist[];
  selectedPlaylistId: string;
  onSelectPlaylist: (playlistId: string) => void;
  placeholder?: string;
}

const PlaylistDropdown: React.FC<PlaylistDropdownProps> = ({ playlists, selectedPlaylistId, onSelectPlaylist, placeholder = 'Select a playlist' }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = playlists.find((p) => p.id === selectedPlaylistId);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-10 w-full items-center justify-between gap-3 border border-input bg-card px-3 py-1.5 text-left text-sm hover:bg-secondary"
      >
        <span className="min-w-0 flex-1">
          <span className={`block truncate ${selected ? '' : 'text-muted-foreground'}`}>{selected?.name || placeholder}</span>
          {selected?.track_count ? <span className="block text-xs text-muted-foreground">{selected.track_count} tracks</span> : null}
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>

      {open && (
        <ul role="listbox" className="absolute top-full z-50 mt-1 max-h-72 w-full overflow-y-auto border border-input bg-card">
          {playlists.length === 0 ? (
            <li className="px-3 py-3 text-sm text-muted-foreground">No playlists found on this service.</li>
          ) : (
            playlists.map((playlist) => (
              <li key={playlist.id} role="option" aria-selected={playlist.id === selectedPlaylistId}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectPlaylist(playlist.id);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-4 border-b border-border px-3 py-2.5 text-left text-sm last:border-b-0 hover:bg-accent"
                >
                  <span className="min-w-0 truncate">{playlist.name}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{playlist.track_count || 0} tracks</span>
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

export default PlaylistDropdown;
