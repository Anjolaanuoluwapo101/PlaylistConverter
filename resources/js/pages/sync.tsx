import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import AlertComponent from '@/components/user/AlertComponent';
import NoPlatformsConnect from '@/components/user/NoPlatformsConnect';
import PageHeader from '@/components/user/PageHeader';
import PlatformDropdown from '@/components/user/PlatformDropdown';
import PlaylistDropdown from '@/components/user/PlaylistDropdown';
import RouteStrip from '@/components/user/RouteStrip';
import ServiceMark, { SERVICES, ServiceId } from '@/components/user/ServiceMark';
import useApiCache from '@/hooks/useApiCache';
import MainLayout from '@/layouts/MainLayout';
import { checkConnectedPlatforms } from '@/utils/checkstatus';
import { Head } from '@inertiajs/react';
import axios, { AxiosError } from 'axios';
import { Loader2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface Playlist {
  id: string;
  name: string;
  description?: string;
  track_count?: number;
  image_url?: string;
}

interface SyncJob {
  id: number;
  status: string;
  source_playlist_id: string;
  target_playlist_id: string;
  source_platform: string;
  target_platform: string;
  remove_extras: boolean;
  results?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

const STATUS_TEXT: Record<string, string> = {
  pending: 'Waiting to start',
  processing: 'Syncing',
  completed: 'Done',
  failed: 'Failed',
};

const asService = (key: string): ServiceId | null => (key in SERVICES ? (key as ServiceId) : null);
const isActive = (status: string) => status === 'pending' || status === 'processing';

function Direction({ from, to }: { from: string; to: string }) {
  const a = asService(from);
  const b = asService(to);
  return (
    <span className="flex flex-wrap items-center gap-x-2">
      {a ? <ServiceMark id={a} /> : from}
      <span aria-hidden>to</span>
      {b ? <ServiceMark id={b} /> : to}
    </span>
  );
}

const Sync: React.FC = () => {
  const {
    syncs: { getSyncHistory },
    conversions: { getConversionHistory },
  } = useApiCache();

  const [connectedPlatforms, setConnectedPlatforms] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [sourcePlatform, setSourcePlatform] = useState<string>('');
  const [targetPlatform, setTargetPlatform] = useState<string>('');
  const [sourcePlaylistId, setSourcePlaylistId] = useState<string>('');
  const [targetPlaylistId, setTargetPlaylistId] = useState<string>('');
  const [sourcePlaylists, setSourcePlaylists] = useState<Playlist[]>([]);
  const [targetPlaylists, setTargetPlaylists] = useState<Playlist[]>([]);
  const [fetchingSourcePlaylists, setFetchingSourcePlaylists] = useState(false);
  const [fetchingTargetPlaylists, setFetchingTargetPlaylists] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncJob, setSyncJob] = useState<SyncJob | null>(null);
  const [syncHistory, setSyncHistory] = useState<SyncJob[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [removeExtras, setRemoveExtras] = useState(false);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [platformsResult, historyResult] = await Promise.all([checkConnectedPlatforms(), getSyncHistory()]);

        if (platformsResult && platformsResult.connected_platforms) {
          setConnectedPlatforms(platformsResult.connected_platforms);
          const connectedKeys = Object.keys(platformsResult.connected_platforms).filter((key) => platformsResult.connected_platforms[key]);
          if (connectedKeys.length > 0) {
            setSourcePlatform(connectedKeys[0]);
            const otherPlatform = connectedKeys.find((key) => key !== connectedKeys[0]);
            if (otherPlatform) {
              setTargetPlatform(otherPlatform);
            }
          }
        }

        if (historyResult.syncs) {
          setSyncHistory(historyResult.syncs);
        }
      } catch (err) {
        console.error('Error loading initial data:', err);
        setError('Could not load your connected services.');
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [getConversionHistory]);

  useEffect(() => {
    if (sourcePlatform) {
      fetchPlaylists(sourcePlatform, 'source');
    }
  }, [sourcePlatform]);

  useEffect(() => {
    if (targetPlatform) {
      fetchPlaylists(targetPlatform, 'target');
    }
  }, [targetPlatform]);

  const fetchPlaylists = async (platform: string, type: 'source' | 'target') => {
    const setFetching = type === 'source' ? setFetchingSourcePlaylists : setFetchingTargetPlaylists;
    const setPlaylists = type === 'source' ? setSourcePlaylists : setTargetPlaylists;

    setFetching(true);
    setError(null);
    try {
      const response = await axios.get(`/playlists/${platform}?limit=50`);
      setPlaylists(response.data.data || []);
    } catch (err) {
      console.error(`Error fetching ${platform} playlists:`, err);
      setError(`Could not load your ${SERVICES[asService(platform) ?? 'spotify'].label} playlists.`);
      setPlaylists([]);
    } finally {
      setFetching(false);
    }
  };

  const handleSync = async () => {
    if (!sourcePlatform || !targetPlatform || !sourcePlaylistId.trim() || !targetPlaylistId.trim()) {
      setError('Choose a service and a playlist on both sides.');
      return;
    }

    setSyncing(true);
    setError(null);
    setSyncJob(null);

    try {
      const response = await axios.post('/sync', {
        source_playlist_id: sourcePlaylistId.trim(),
        source_platform: sourcePlatform,
        target_playlist_id: targetPlaylistId.trim(),
        target_platform: targetPlatform,
        remove_extras: removeExtras,
      });

      setSyncJob(response.data.job);
      pollSyncStatus(response.data.job.id);
      const historyResult = await getSyncHistory();
      if (historyResult.syncs) {
        setSyncHistory(historyResult.syncs);
      }
    } catch (err) {
      console.error('Sync error:', err);
      const errorData = (err as AxiosError)?.response?.data;
      const errorMessage = typeof errorData === 'string' ? errorData : (errorData as { message?: string })?.message || 'Could not start the sync.';
      setError(errorMessage);
    } finally {
      setSyncing(false);
    }
  };

  const pollSyncStatus = async (jobId: number) => {
    const poll = async () => {
      try {
        const response = await axios.get(`/sync/${jobId}`);
        const job = response.data.job;
        setSyncJob(job);

        if (isActive(job.status)) {
          setTimeout(poll, 10000);
        } else {
          const historyResult = await getSyncHistory();
          if (historyResult.syncs) {
            setSyncHistory(historyResult.syncs);
          }
        }
      } catch (err: unknown) {
        console.error('Error polling sync status:', err);
        const errorData = (err as AxiosError)?.response?.data;
        const errorMessage = typeof errorData === 'string' ? errorData : (errorData as { message?: string })?.message || 'Could not check the sync status.';
        setError(errorMessage);
      }
    };

    poll();
  };

  if (loading) {
    return (
      <MainLayout>
        <Head title="Sync" />
        <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground" role="status">
          <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading" />
        </div>
      </MainLayout>
    );
  }

  const connectedPlatformKeys = Object.keys(connectedPlatforms).filter((key) => connectedPlatforms[key]);
  const jobActive = !!syncJob && isActive(syncJob.status);
  const canSync = !syncing && !!sourcePlatform && !!targetPlatform && !!sourcePlaylistId.trim() && !!targetPlaylistId.trim();

  return (
    <MainLayout>
      <Head title="Sync" />
      <PageHeader title="Sync" description="Bring an existing playlist up to date with another one, on the same or a different service." />

      {connectedPlatformKeys.length === 0 ? (
        <NoPlatformsConnect />
      ) : (
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <RouteStrip from={asService(sourcePlatform)} to={asService(targetPlatform)} live={syncing || jobActive} />

            {error && !syncing && <AlertComponent type="error" message={error} className="mt-6" />}

            <div className="mt-8 space-y-8">
              <fieldset className="space-y-4">
                <legend className="text-lg font-bold">Copy from</legend>
                <div className="space-y-2">
                  <Label>Service</Label>
                  <PlatformDropdown
                    label="Source service"
                    connectedPlatformKeys={connectedPlatformKeys}
                    selectedPlatform={sourcePlatform}
                    onSelectPlatform={(platform) => {
                      setSourcePlatform(platform);
                      setSourcePlaylistId('');
                      setSourcePlaylists([]);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Playlist</Label>
                  {fetchingSourcePlaylists ? (
                    <div className="flex h-10 items-center text-muted-foreground" role="status">
                      <Loader2 className="h-4 w-4 animate-spin" aria-label="Loading playlists" />
                    </div>
                  ) : (
                    <PlaylistDropdown playlists={sourcePlaylists} selectedPlaylistId={sourcePlaylistId} onSelectPlaylist={setSourcePlaylistId} placeholder="Select source playlist" />
                  )}
                </div>
              </fieldset>

              <fieldset className="space-y-4 border-t border-border pt-8">
                <legend className="text-lg font-bold">Update</legend>
                <div className="space-y-2">
                  <Label>Service</Label>
                  <PlatformDropdown
                    label="Target service"
                    connectedPlatformKeys={connectedPlatformKeys}
                    selectedPlatform={targetPlatform}
                    onSelectPlatform={(platform) => {
                      setTargetPlatform(platform);
                      setTargetPlaylistId('');
                      setTargetPlaylists([]);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Playlist</Label>
                  {fetchingTargetPlaylists ? (
                    <div className="flex h-10 items-center text-muted-foreground" role="status">
                      <Loader2 className="h-4 w-4 animate-spin" aria-label="Loading playlists" />
                    </div>
                  ) : (
                    <PlaylistDropdown playlists={targetPlaylists} selectedPlaylistId={targetPlaylistId} onSelectPlaylist={setTargetPlaylistId} placeholder="Select target playlist" />
                  )}
                </div>
              </fieldset>

              <div className="flex items-start gap-3 border-t border-border pt-8">
                <Checkbox id="removeExtras" checked={removeExtras} onCheckedChange={(v) => setRemoveExtras(v === true)} className="mt-0.5" />
                <Label htmlFor="removeExtras" className="font-normal leading-snug">
                  Also remove tracks from the target playlist that are not in the source playlist
                </Label>
              </div>

              <Button onClick={handleSync} disabled={!canSync} size="lg">
                {syncing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Starting...
                  </>
                ) : (
                  'Sync playlists'
                )}
              </Button>
            </div>
          </div>

          <div className="space-y-10 lg:col-span-5 lg:col-start-8">
            {syncJob && (
              <section aria-live="polite">
                <h2 className="text-xl font-bold">Current sync</h2>
                <div className="mt-2 text-sm text-muted-foreground">
                  <Direction from={syncJob.source_platform} to={syncJob.target_platform} />
                </div>
                <p className="mt-6 flex items-center gap-2 font-medium">
                  {jobActive && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                  {STATUS_TEXT[syncJob.status] ?? syncJob.status}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{syncJob.remove_extras ? 'Extra tracks are removed from the target.' : 'Extra tracks stay on the target.'}</p>

                {syncJob.status === 'completed' && <AlertComponent type="success" className="mt-6" message="Both playlists are now in sync." />}
                {syncJob.status === 'failed' && <AlertComponent type="error" className="mt-6" message="The sync failed. Check that both services are still connected, then try again." />}
              </section>
            )}

            {syncHistory.length > 0 && (
              <section>
                <h2 className="text-xl font-bold">Past syncs</h2>
                <ul className="mt-4 divide-y divide-border border-y border-border">
                  {syncHistory.slice(0, 10).map((job) => (
                    <li key={job.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                      <Direction from={job.source_platform} to={job.target_platform} />
                      <span className="shrink-0 text-muted-foreground">
                        {STATUS_TEXT[job.status] ?? job.status}, {new Date(job.created_at).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      )}
    </MainLayout>
  );
};

export default Sync;
