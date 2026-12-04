import { Checkbox } from '@/components/ui/checkbox';
import { Playlist as PlaylistType } from '@/types/index';
import { ListMusic, MoreHorizontal } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';

interface PlaylistCardProps {
  playlist: PlaylistType;
  platform: string;
  isSelected: boolean;
  onSelect: (playlistId: string) => void;
  onView: (playlistId: string) => void;
  onDelete?: (playlistId: string) => void;
  onSettings?: (playlist: PlaylistType) => void;
}

/** One ruled row in the playlist list. */
const PlaylistCard: React.FC<PlaylistCardProps> = ({ playlist, isSelected, onSelect, onView, onDelete, onSettings }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

  const menuItem = 'block w-full px-3 py-2 text-left text-sm hover:bg-accent';

  return (
    <li className={`flex items-center gap-4 py-3 ${isSelected ? 'bg-accent' : ''}`}>
      <Checkbox checked={isSelected} onCheckedChange={() => onSelect(playlist.id)} aria-label={`Select ${playlist.name}`} className="ml-2" />

      <button type="button" onClick={() => onView(playlist.id)} className="flex min-w-0 flex-1 items-center gap-4 text-left">
        {playlist.image_url ? (
          <img src={playlist.image_url} alt="" className="h-12 w-12 shrink-0 object-cover" />
        ) : (
          <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-secondary text-muted-foreground">
            <ListMusic className="h-5 w-5" aria-hidden />
          </span>
        )}
        <span className="min-w-0">
          <span className="block truncate font-medium">{playlist.name}</span>
          <span className="block truncate text-sm text-muted-foreground">
            {playlist.track_count ? `${playlist.track_count} tracks` : 'Playlist'}
            {playlist.owner ? `, by ${playlist.owner}` : ''}
          </span>
        </span>
      </button>

      <div className="relative mr-2" ref={ref}>
        <button
          type="button"
          aria-label={`Actions for ${playlist.name}`}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="p-2 text-muted-foreground hover:text-foreground"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
        {open && (
          <div role="menu" className="absolute right-0 z-20 mt-1 w-40 border border-input bg-card">
            <button
              role="menuitem"
              className={menuItem}
              onClick={() => {
                onSettings?.(playlist);
                setOpen(false);
              }}
            >
              Settings
            </button>
            <button
              role="menuitem"
              className={`${menuItem} text-destructive`}
              onClick={() => {
                onDelete?.(playlist.id);
                setOpen(false);
              }}
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </li>
  );
};

export default PlaylistCard;
