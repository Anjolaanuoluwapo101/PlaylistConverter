import React, { useState, useEffect } from 'react';
import { Music, Trash2, Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import axios from 'axios';
import ErrorState from '@/components/user/ErrorState';
import FilterControls from '@/components/user/FilterControls';
import ConfirmationModal from '@/components/user/ConfirmationModal';
import TrackSearchSection from '@/components/user/TrackSearchSection';
import AlertComponent from '@/components/user/AlertComponent';
// Removed PlaylistSettingsSection import

export interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  image?: string;
  duration_ms: number;
}

interface SearchTrack {
  id: string;
  name: string;
  artist: string;
  platform: 'spotify' | 'youtube' | 'deezer';
  track_id: string;
}

export interface TracksResponse {
  tracks: {
    items: Track[];
    count: number;
    offset?: number;
    next_page_token?: string | null;
    prev_page_token?: string | null;
    has_more?: boolean;
    has_previous?: boolean;
    total?: number;
  };
  count: number;
  offset?: number;
  next_page_token?: string | null;
  prev_page_token?: string | null;
  has_more?: boolean;
  has_previous?: boolean;
  total?: number;
}

export interface Playlist {
  id: string;
  name: string;
  // Add other playlist properties as needed
}

interface PlaylistTracksProps {
  playlistId: string;
  platformId: string;
  onHide?: () => void;
}

export default function PlaylistTracks({ playlistId, platformId }: PlaylistTracksProps) {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Selection and deletion state
  const [selectedTracks, setSelectedTracks] = useState<string[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState<string | null>(null);

  // Add tracks state
  const [showAddTracks, setShowAddTracks] = useState(false);
  const [selectedSearchTracks, setSelectedSearchTracks] = useState<SearchTrack[]>([]);
  const [addSuccess, setAddSuccess] = useState<string | null>(null);

  // Filter and sort state
  const [sortBy, setSortBy] = useState<string>('title');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [applyingFilters, setApplyingFilters] = useState(false);

  // Track addition state
  const [addingTracks, setAddingTracks] = useState(false);

  // Pagination state
  const [pagination, setPagination] = useState({
    offset: 0,
    pageToken: null as string | null,
    prevPageToken: null as string | null,
    hasMore: false,
    hasPrevious: false,
    total: 0
  });

  const fetchTracks = async (offset?: number, pageToken?: string | null, sortByParam?: string, orderParam?: string) => {
    try {
      setIsLoading(true);
      let url = `/playlists/${platformId}/${playlistId}/tracks?limit=20`;
      if ((platformId === 'spotify' || platformId === 'deezer') && offset !== undefined) {
        url += `&offset=${offset}`;
      } else if (platformId === 'youtube' && pageToken) {
        url += `&page_token=${pageToken}`;
      }

      // Add sorting parameters
      if (sortByParam) {
        url += `&sort_by=${sortByParam}`;
      }
      if (orderParam) {
        url += `&order=${orderParam}`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Failed to fetch tracks');
      }
      const data: TracksResponse = await response.json();
      setTracks(data.tracks.items);

      // Update pagination state
      setPagination({
        offset: offset || 0,
        pageToken: pageToken || null,
        prevPageToken: data.tracks.prev_page_token || null,
        hasMore: data.tracks.has_more || false,
        hasPrevious: data.tracks.has_previous || false,
        total: data.tracks.total || 0
      });

      setIsLoading(false);
    } catch {
      setError('Failed to load tracks');
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTracks();
  }, [playlistId, platformId]);

  // Handle applying filters
  const handleApplyFilters = () => {
    setApplyingFilters(true);
    fetchTracks(undefined, undefined, sortBy, order).finally(() => {
      setApplyingFilters(false);
    });
  };

  // Pagination handlers
  const loadNextPage = () => {
    if ((platformId === 'spotify' || platformId === 'deezer') && pagination.offset !== null) {
      fetchTracks(pagination.offset + 20);
    } else if (platformId === 'youtube' && pagination.pageToken) {
      fetchTracks(undefined, pagination.pageToken);
    }
  };

  const loadPreviousPage = () => {
    if ((platformId === 'spotify' || platformId === 'deezer') && pagination.offset !== null && pagination.offset > 0) {
      fetchTracks(Math.max(0, pagination.offset - 20));
    } else if (platformId === 'youtube' && pagination.prevPageToken) {
      fetchTracks(undefined, pagination.prevPageToken);
    }
  };

  // Add tracks handlers
  const handleAddTrack = (track: SearchTrack) => {
    if (selectedSearchTracks.length >= 5) return;
    if (!selectedSearchTracks.find(t => t.id === track.id)) {
      setSelectedSearchTracks([...selectedSearchTracks, track]);
    }
  };

  const handleRemoveTrack = (trackId: string) => {
    setSelectedSearchTracks(selectedSearchTracks.filter(t => t.id !== trackId));
  };

  const handleAddTracksToPlaylist = async () => {
    if (selectedSearchTracks.length === 0) {
      setError('Please select at least one track to add');
      return;
    }

    try {
      const trackIds = selectedSearchTracks.map(track => track.track_id);
      setAddingTracks(true);
      setError(null); // Clear any previous errors
      
      await axios.post(`/playlists/${platformId}/${playlistId}/tracks`, {
        track_ids: trackIds
      });

      // Refresh tracks after addition
      await fetchTracks();
      
      setAddingTracks(false);
      setShowAddTracks(false);
      setAddSuccess(`Successfully added ${selectedSearchTracks.length} track${selectedSearchTracks.length !== 1 ? 's' : ''}`);

      // Clear selected search tracks
      setSelectedSearchTracks([]);

      // Clear success message after 3 seconds
      setTimeout(() => setAddSuccess(null), 3000);
    } catch (err) {
      setAddingTracks(false);
      setShowAddTracks(false);
      console.error('Error adding tracks:', err);
      setError('Failed to add tracks');
      
      // Clear error message after 3 seconds
      setTimeout(() => setError(null), 3000);
    }
  };

  if (isLoading) return (
    <div className="flex min-h-[30vh] items-center justify-center text-muted-foreground" role="status">
      <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading tracks" />
    </div>
  );

  if (error) return (
    <ErrorState error={error} onDismiss={() => setError(null)} />
  );

  const fmt = (ms: number) => (ms ? `${Math.floor(ms / 60000)}:${Math.floor((ms % 60000) / 1000).toString().padStart(2, '0')}` : '');

  return (
    <div className="w-full max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <FilterControls
          sortBy={sortBy}
          order={order}
          onSortByChange={setSortBy}
          onOrderChange={setOrder}
          onApplyFilters={handleApplyFilters}
          sortOptions={[
            { value: 'title', label: 'Title' },
            { value: 'artist', label: 'Artist' },
            { value: 'duration', label: 'Duration' },
            { value: 'date', label: 'Date added' }
          ]}
          isLoading={applyingFilters}
        />
        <Button variant={showAddTracks ? 'outline' : 'default'} onClick={() => setShowAddTracks(!showAddTracks)}>
          <Plus className="h-4 w-4" aria-hidden />
          {showAddTracks ? 'Cancel' : 'Add tracks'}
        </Button>
      </div>

      {showAddTracks && (
        <div className="mt-6 border-y border-border py-6">
          <TrackSearchSection
            selectedPlatforms={[platformId]}
            selectedTracks={selectedSearchTracks}
            onAddTrack={handleAddTrack}
            onRemoveTrack={handleRemoveTrack}
            maxTracks={5}
          />
          <div className="mt-6 flex gap-3">
            <Button onClick={handleAddTracksToPlaylist} disabled={selectedSearchTracks.length === 0 || addingTracks}>
              {addingTracks ? 'Adding...' : 'Add to playlist'}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowAddTracks(false);
                setSelectedSearchTracks([]);
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {addSuccess && <AlertComponent message={addSuccess} type="success" className="mt-6" />}

      {selectedTracks.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-l-2 border-primary bg-accent p-3">
          <p className="font-medium">
            {selectedTracks.length} track{selectedTracks.length !== 1 ? 's' : ''} selected
            <button onClick={() => setSelectedTracks([])} className="ml-3 text-sm font-normal underline underline-offset-4">
              Clear
            </button>
          </p>
          <Button
            variant="destructive"
            onClick={() => {
              setDeleteSuccess(null);
              setError(null);
              setShowDeleteModal(true);
            }}
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            Delete selected
          </Button>
        </div>
      )}

      <ul className="mt-6 divide-y divide-border border-y border-border">
        {tracks.map(track => (
          <li key={track.id} className="flex items-center gap-4 py-3">
            <Checkbox
              className="ml-2"
              aria-label={`Select ${track.title}`}
              checked={selectedTracks.includes(track.id)}
              onCheckedChange={() =>
                setSelectedTracks(prev => (prev.includes(track.id) ? prev.filter(id => id !== track.id) : [...prev, track.id]))
              }
            />
            {track.image ? (
              <img src={track.image} alt="" className="h-12 w-12 shrink-0 object-cover" />
            ) : (
              <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-secondary text-muted-foreground">
                <Music className="h-5 w-5" aria-hidden />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{track.title}</p>
              <p className="truncate text-sm text-muted-foreground">
                {track.artist}
                {track.album ? `, ${track.album}` : ''}
              </p>
            </div>
            <span className="mr-2 shrink-0 text-sm tabular-nums text-muted-foreground">{fmt(track.duration_ms)}</span>
          </li>
        ))}
      </ul>

      {tracks.length > 0 && (
        <div className="mt-8 flex items-center gap-4">
          <Button variant="outline" onClick={loadPreviousPage} disabled={!pagination.hasPrevious}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">Page {Math.floor(pagination.offset / 20) + 1}</span>
          <Button variant="outline" onClick={loadNextPage} disabled={!pagination.hasMore}>
            Next
          </Button>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        title="Delete Tracks"
        message={`Are you sure you want to delete ${selectedTracks.length} track${selectedTracks.length !== 1 ? 's' : ''} from this playlist? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={async () => {
          setError(null);
          setDeleteSuccess(null);
          try {
            await axios.delete(`/playlists/${platformId}/${playlistId}/tracks`, {
              data: { track_ids: selectedTracks }
            });
            // Refresh tracks after deletion
            await fetchTracks();
            setSelectedTracks([]);
            setDeleteSuccess(`Successfully deleted ${selectedTracks.length} track${selectedTracks.length !== 1 ? 's' : ''}`);
            
            // Close modal programmatically after a short delay to allow success message to show
            setTimeout(() => {
              setShowDeleteModal(false);
            }, 2000);
          } catch (err) {
            console.error('Error deleting tracks:', err);
            setError('Failed to delete tracks');
            throw err; // Re-throw to trigger error state in modal
          }
        }}
        onCancel={() => {
          setShowDeleteModal(false);
          setDeleteSuccess(null);
          setError(null);
        }}
        showSuccess={!!deleteSuccess}
        successMessage={deleteSuccess || "Operation completed successfully!"}
        showError={!!error && error === 'Failed to delete tracks'}
        errorMessage={error === 'Failed to delete tracks' ? error : "An error occurred. Please try again."}
      />
    </div>
  );
}