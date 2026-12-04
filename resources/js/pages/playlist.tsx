import { ConnectedPlatforms, Playlist as PlaylistType } from '@/types/index';
import { checkConnectedPlatforms } from '@/utils/checkstatus';
import axios from 'axios';
import { ArrowLeft, Loader2, Trash2 } from 'lucide-react';
import { Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import React, { useEffect, useState } from 'react';
import PlaylistTracks from './tracks';

import EmptyPlaylistState from '@/components/user/EmptyPlaylistState';
import NoPlatformsConnect from '@/components/user/NoPlatformsConnect';
import PlatformDropdown from '@/components/user/PlatformDropdown';
import ConfirmationModal from '@/components/user/ConfirmationModal';
import PlaylistGrid from '@/components/user/PlaylistGrid';
import FilterControls from '@/components/user/FilterControls';
import AlertComponent from '@/components/user/AlertComponent';
import PageHeader from '@/components/user/PageHeader';
import MainLayout from '@/layouts/MainLayout';
import PlaylistSettingsModal from '@/components/user/PlaylistSettingsModal'; // Import the new modal

// --- Main Component ---

export function Playlist() {
  // --- State Management ---
  const [connectedPlatforms, setConnectedPlatforms] = useState<Record<string, boolean>>({});
  const [selectedPlatform, setSelectedPlatform] = useState<string>('');
  const [playlists, setPlaylists] = useState<PlaylistType[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchingPlaylists, setFetchingPlaylists] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showPlaylists, setShowPlaylists] = useState(true);
  const [playlistId, setPlaylistId] = useState<string | null>(null);

  // State for settings modal
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedPlaylistForSettings, setSelectedPlaylistForSettings] = useState<PlaylistType | null>(null);

  // Selection and deletion state
  const [selectedPlaylists, setSelectedPlaylists] = useState<string[]>([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteSuccess, setDeleteSuccess] = useState<string | null>(null);

  // Filter and sort state
  const [sortBy, setSortBy] = useState<string>('name');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [applyingFilters, setApplyingFilters] = useState(false);

  // Pagination state
  const [pagination, setPagination] = useState({
    offset: 0,
    pageToken: null as string | null,
    prevPageToken: null as string | null,
    hasMore: false,
    hasPrevious: false,
    total: 0
  });
  // --- Effects ---

  // Load connected platforms on initial render
  useEffect(() => {
    const loadConnectedPlatforms = async () => {
      try {
        const result: ConnectedPlatforms | null = await checkConnectedPlatforms();
        if (result && result.connected_platforms) {
          setConnectedPlatforms(result.connected_platforms);
          const connectedKeys = Object.keys(result.connected_platforms).filter(key => result.connected_platforms[key]);
          if (connectedKeys.length > 0) {
            setSelectedPlatform(connectedKeys[0]);
          }
        }
      } catch (err) {
        console.error('Error loading connected platforms:', err);
        setError('Failed to load connected platforms');
      } finally {
        setLoading(false);
      }
    };

    loadConnectedPlatforms();
  }, []);

  // Fetch playlists when a platform is selected
  useEffect(() => {
    if (selectedPlatform) {
      fetchPlaylists(selectedPlatform);
    }
  }, [selectedPlatform]);

  // Handle platform selection - reset view to show playlists
  const handlePlatformSelect = (platform: string) => {
    setSelectedPlatform(platform);
    setShowPlaylists(true);
    setPlaylistId(null);
    //reset any selected playlists
    setSelectedPlaylists([]);
    // Reset pagination when switching platforms
    setPagination({
      offset: 0,
      pageToken: null,
      prevPageToken: null,
      hasMore: false,
      hasPrevious: false,
      total: 0
    });
  };

  // --- Data Fetching ---
  const fetchPlaylists = async (platform: string, offset?: number, pageToken?: string | null, sortByParam?: string, orderParam?: string) => {
    setFetchingPlaylists(true);
    setError(null);
    try {
      let url = `/playlists/${platform}?limit=20`;
      if ((platform === 'spotify' || platform === 'deezer') && offset !== undefined) {
        url += `&offset=${offset}`;
      } else if (platform === 'youtube' && pageToken) {
        url += `&page_token=${pageToken}`;
      }

      // Add sorting parameters
      if (sortByParam) {
        url += `&sort_by=${sortByParam}`;
      }
      if (orderParam) {
        url += `&order=${orderParam}`;
      }

      const response = await axios.get(url);
      const data = response.data;

      // Update playlists
      setPlaylists(data.data || []);

      // Update pagination state
      setPagination({
        offset: data.offset || 0,
        pageToken: data.next_page_token || null,
        prevPageToken: data.prev_page_token || null,
        hasMore: data.has_more || false,
        hasPrevious: data.has_previous || false,
        total: data.total || 0
      });
    } catch (err) {
      console.error(`Error fetching ${platform} playlists:`, err);
      setError(`Failed to fetch ${platform} playlists`);
      setPlaylists([]);
    } finally {
      setFetchingPlaylists(false);
      //So that Error set by catch block is visible for few seconds
      setTimeout(() => {
        setError(null);
      }, 2500)
    }
  };

  // Handle applying filters
  const handleApplyFilters = () => {
    setApplyingFilters(true);
    fetchPlaylists(selectedPlatform, undefined, undefined, sortBy, order).finally(() => {
      setApplyingFilters(false);
    });
  };

  // Pagination handlers
  const loadNextPage = () => {
    if ((selectedPlatform === 'spotify' || selectedPlatform === 'deezer') && pagination.offset !== null) {
      fetchPlaylists(selectedPlatform, pagination.offset + 20);
    } else if (selectedPlatform === 'youtube' && pagination.pageToken) {
      fetchPlaylists(selectedPlatform, undefined, pagination.pageToken);
    }
  };

  const loadPreviousPage = () => {
    if ((selectedPlatform === 'spotify' || selectedPlatform === 'deezer') && pagination.offset !== null && pagination.offset > 0) {
      fetchPlaylists(selectedPlatform, Math.max(0, pagination.offset - 20));
    } else if (selectedPlatform === 'youtube' && pagination.prevPageToken) {
      fetchPlaylists(selectedPlatform, undefined, pagination.prevPageToken);
    }
  };

  // Playlist handlers
  const handleSelectPlaylist = (playlistId: string) => {
    setSelectedPlaylists(prev =>
      prev.includes(playlistId)
        ? prev.filter(id => id !== playlistId)
        : [...prev, playlistId]
    );
  };

  const handleViewPlaylist = (playlistId: string) => {
    setPlaylistId(playlistId);
    setShowPlaylists(false);
  };

  // Handle delete from hamburger menu
  const handleDeleteFromMenu = (playlistId: string) => {
    // Set the playlist to be deleted
    setSelectedPlaylists([playlistId]);
    // Show the delete confirmation modal
    setShowDeleteModal(true);
  };

  // Handle settings from hamburger menu
  const handleSettingsFromMenu = (playlist: PlaylistType) => {
    setSelectedPlaylistForSettings(playlist);
    setShowSettingsModal(true);
  };

  // --- Render Logic ---

  if (loading) {
    return (
      <MainLayout>
        <Head title="Playlists" />
        <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground" role="status">
          <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading" />
        </div>
      </MainLayout>
    );
  }

  const connectedPlatformKeys = Object.keys(connectedPlatforms).filter(key => connectedPlatforms[key]);

  if (connectedPlatformKeys.length === 0) {
    return (
      <MainLayout>
        <Head title="Playlists" />
        <PageHeader title="Playlists" description="Browse and manage the playlists on your connected services." />
        <NoPlatformsConnect />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Head title="Playlists" />
      <PageHeader title="Playlists" description="Browse and manage the playlists on your connected services." />

      <div className="max-w-xs">
        <PlatformDropdown
          label="Service"
          connectedPlatformKeys={connectedPlatformKeys}
          selectedPlatform={selectedPlatform}
          onSelectPlatform={handlePlatformSelect}
        />
      </div>

      <div className="mt-6 space-y-4">
        {deleteSuccess && <AlertComponent message={deleteSuccess} type="success" />}
        <AlertComponent message="Playlists created by someone else cannot be changed." type="info" />
        {error && !fetchingPlaylists && <AlertComponent message={error} type="error" />}
      </div>

      {!showPlaylists && (
        <Button variant="outline" className="mt-8" onClick={() => setShowPlaylists(true)}>
          <ArrowLeft className="h-4 w-4" aria-hidden /> All playlists
        </Button>
      )}

      <div className="mt-8">
        {selectedPlatform && showPlaylists && (
          <div>
            <FilterControls
              sortBy={sortBy}
              order={order}
              onSortByChange={setSortBy}
              onOrderChange={setOrder}
              onApplyFilters={handleApplyFilters}
              sortOptions={[
                { value: 'name', label: 'Name' },
                { value: 'tracks', label: 'Track count' },
                { value: 'date', label: 'Created date' }
              ]}
              isLoading={applyingFilters}
            />

            {selectedPlaylists.length > 0 && !fetchingPlaylists && (
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-l-2 border-primary bg-accent p-3">
                <p className="font-medium">
                  {selectedPlaylists.length} playlist{selectedPlaylists.length !== 1 ? 's' : ''} selected
                  <button onClick={() => setSelectedPlaylists([])} className="ml-3 text-sm font-normal underline underline-offset-4">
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

            <div className="mt-6">
              {fetchingPlaylists ? (
                <div className="flex items-center gap-3 py-12 text-muted-foreground" role="status">
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Loading playlists...
                </div>
              ) : !error && playlists.length > 0 ? (
                <>
                  <PlaylistGrid
                    playlists={playlists}
                    platform={selectedPlatform}
                    selectedPlaylists={selectedPlaylists}
                    onSelectPlaylist={handleSelectPlaylist}
                    onViewPlaylist={handleViewPlaylist}
                    onDeletePlaylist={handleDeleteFromMenu}
                    onSettingsPlaylist={handleSettingsFromMenu}
                  />

                  <div className="mt-8 flex items-center gap-4">
                    <Button variant="outline" onClick={loadPreviousPage} disabled={!pagination.hasPrevious}>
                      Previous
                    </Button>
                    <span className="text-sm text-muted-foreground">Page {Math.floor(pagination.offset / 20) + 1}</span>
                    <Button variant="outline" onClick={loadNextPage} disabled={!pagination.hasMore}>
                      Next
                    </Button>
                  </div>
                </>
              ) : null}

              {selectedPlatform && !fetchingPlaylists && !error && playlists.length === 0 && (
                <EmptyPlaylistState platform={selectedPlatform} />
              )}
            </div>
          </div>
        )}

        {playlistId && !showPlaylists && (
          <PlaylistTracks
            playlistId={playlistId}
            platformId={selectedPlatform}
          />
        )}
      </div>

      {/* Playlist Settings Modal */}
      {selectedPlaylistForSettings && (
        <PlaylistSettingsModal
          isOpen={showSettingsModal}
          platform={selectedPlatform}
          playlistId={selectedPlaylistForSettings.id}
          playlistName={selectedPlaylistForSettings.name}
          onClose={() => {
            setShowSettingsModal(false);
            setSelectedPlaylistForSettings(null);
          }}
          onSettingsUpdated={async () => {
            // Refresh playlists after settings update
            await fetchPlaylists(selectedPlatform);
          }}
        />
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        title="Delete Playlists"
        message={`Are you sure you want to delete ${selectedPlaylists.length} playlist${selectedPlaylists.length !== 1 ? 's' : ''}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={async () => {
          setError(null);
          setDeleteSuccess(null);
          try {
            await axios.delete(`/playlists/${selectedPlatform}`, {
              data: { playlist_ids: selectedPlaylists }
            });
            // Refresh playlists after deletion
            await fetchPlaylists(selectedPlatform);
            setSelectedPlaylists([]);
            setDeleteSuccess(`Successfully deleted ${selectedPlaylists.length} playlist${selectedPlaylists.length !== 1 ? 's' : ''}`);

            // Close modal programmatically after a short delay to allow success message to show
            setTimeout(() => {
              setShowDeleteModal(false);
            }, 2000);
          } catch (err) {
            console.error('Error deleting playlists:', err);
            setError('Failed to delete playlists');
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
        showError={error === 'Failed to delete playlists'}
        errorMessage={error === 'Failed to delete playlists' ? error : "An error occurred. Please try again."}
      />
    </MainLayout>
  );
};

export default Playlist;