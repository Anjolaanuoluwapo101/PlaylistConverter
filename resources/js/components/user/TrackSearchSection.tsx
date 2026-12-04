import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import axios from 'axios';
import { Loader2, Plus, X } from 'lucide-react';
import React, { useState } from 'react';
import ServiceMark, { SERVICES, ServiceId } from './ServiceMark';

interface Track {
  id: string;
  name: string;
  artist: string;
  platform: 'spotify' | 'youtube' | 'deezer';
  track_id: string;
}

interface TrackSearchSectionProps {
  selectedPlatforms: string[];
  selectedTracks: Track[];
  onAddTrack: (track: Track) => void;
  onRemoveTrack: (trackId: string) => void;
  maxTracks?: number;
}

function TrackLine({ track }: { track: Track }) {
  return (
    <div className="min-w-0">
      <p className="truncate font-medium">{track.name}</p>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
        {track.artist}
        {track.platform in SERVICES && <ServiceMark id={track.platform as ServiceId} />}
      </p>
    </div>
  );
}

const TrackSearchSection: React.FC<TrackSearchSectionProps> = ({ selectedPlatforms, selectedTracks, onAddTrack, onRemoveTrack, maxTracks = 5 }) => {
  const [artistQuery, setArtistQuery] = useState('');
  const [titleQuery, setTitleQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Track[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const searchTracks = async () => {
    if (titleQuery.trim() === '' || artistQuery.trim() === '' || selectedPlatforms.length === 0) return;

    setIsSearching(true);
    setSearchResults([]);
    setSearchError(null);
    try {
      const allTracks: Track[] = [];

      for (const platform of selectedPlatforms) {
        const response = await axios.post(`/${platform}/search`, {
          title: titleQuery,
          artist: artistQuery,
        });

        if (response.data.tracks && Array.isArray(response.data.tracks)) {
          const tracks = response.data.tracks.map((track: Record<string, unknown>) => ({
            id: `${platform}-${track.id}`,
            name: track.title,
            artist: track.artist,
            platform: `${platform}` as const,
            track_id: track.id,
          })) as Track[];
          allTracks.push(...tracks);
        }
      }

      setSearchResults(allTracks);
    } catch (error) {
      console.error('Search failed:', error);
      setSearchError('The search failed. Try again.');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const atLimit = selectedTracks.length >= maxTracks;

  return (
    <div>
      <h3 className="text-lg font-bold">Tracks</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Search for up to {maxTracks} tracks. Pick services above first.
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <div className="space-y-1.5">
          <Label htmlFor="track-artist">Artist</Label>
          <Input id="track-artist" type="text" value={artistQuery} onChange={(e) => setArtistQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), searchTracks())} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="track-title">Song title</Label>
          <Input id="track-title" type="text" value={titleQuery} onChange={(e) => setTitleQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), searchTracks())} />
        </div>
        <div className="flex items-end">
          <Button type="button" variant="outline" onClick={searchTracks} disabled={isSearching || selectedPlatforms.length === 0} className="w-full md:w-auto">
            {isSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Searching...
              </>
            ) : (
              'Search'
            )}
          </Button>
        </div>
      </div>

      {searchError && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {searchError}
        </p>
      )}

      {searchResults.length > 0 && (
        <div className="mt-6">
          <h4 className="font-bold">Results</h4>
          <ul className="mt-2 max-h-72 divide-y divide-border overflow-y-auto border-y border-border">
            {searchResults.map((track) => (
              <li key={track.id} className="flex items-center justify-between gap-4 py-3">
                <TrackLine track={track} />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  aria-label={`Add ${track.name}`}
                  onClick={() => onAddTrack(track)}
                  disabled={atLimit || selectedTracks.some((t) => t.id === track.id)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {selectedTracks.length > 0 && (
        <div className="mt-6">
          <h4 className="font-bold">
            Selected ({selectedTracks.length} of {maxTracks})
          </h4>
          <ul className="mt-2 divide-y divide-border border-y border-border">
            {selectedTracks.map((track) => (
              <li key={track.id} className="flex items-center justify-between gap-4 py-3">
                <TrackLine track={track} />
                <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${track.name}`} onClick={() => onRemoveTrack(track.id)}>
                  <X className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default TrackSearchSection;
