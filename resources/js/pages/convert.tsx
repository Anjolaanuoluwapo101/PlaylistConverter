import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AlertComponent from '@/components/user/AlertComponent';
import MatchMark from '@/components/user/MatchMark';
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

interface ConversionJob {
  id: number;
  status: string;
  source_playlist: {
    id: string;
    name: string;
    platform: string;
  };
  target_platform: string;
  total_tracks: number;
  matched_tracks: number;
  failed_tracks: number;
  progress_percentage: number;
  target_playlist_id?: string;
  created_at: string;
}

const STATUS_TEXT: Record<string, string> = {
  pending: 'Waiting to start',
  processing: 'Matching tracks',
  completed: 'Done',
  failed: 'Failed',
};

const asService = (key: string): ServiceId | null => (key in SERVICES ? (key as ServiceId) : null);
const isActive = (status: string) => status === 'pending' || status === 'processing';

/** Matched and not-found counts for one job, using the same marks as the match list. */
function Tally({ job }: { job: ConversionJob }) {
  return (
    <dl className="grid grid-cols-3 gap-4 border-y border-border py-4 text-sm">
      <div>
        <dt className="text-muted-foreground">Tracks</dt>
        <dd className="mt-1 text-2xl font-bold">{job.total_tracks}</dd>
      </div>
      <div>
        <dt className="flex items-center gap-1.5 text-muted-foreground">
          <MatchMark state="matched" /> Matched
        </dt>
        <dd className="mt-1 text-2xl font-bold">{job.matched_tracks}</dd>
      </div>
      <div>
        <dt className="flex items-center gap-1.5 text-muted-foreground">
          <MatchMark state="missing" /> Not found
        </dt>
        <dd className="mt-1 text-2xl font-bold">{job.failed_tracks}</dd>
      </div>
    </dl>
  );
}

const Convert: React.FC = () => {
  const { conversions: { getConversionHistory, invalidateConversionHistory } } = useApiCache();

  const [connectedPlatforms, setConnectedPlatforms] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [sourcePlatform, setSourcePlatform] = useState<string>('');
  const [targetPlatform, setTargetPlatform] = useState<string>('');
  const [sourcePlaylistId, setSourcePlaylistId] = useState<string>('');
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [fetchingPlaylists, setFetchingPlaylists] = useState(false);
  const [converting, setConverting] = useState(false);
  const [conversionJob, setConversionJob] = useState<ConversionJob | null>(null);
  const [conversionHistory, setConversionHistory] = useState<ConversionJob[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [targetPlaylistName, setTargetPlaylistName] = useState<string>('');
  const [targetPlaylistDescription, setTargetPlaylistDescription] = useState<string>('');

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [platformsResult, historyResult] = await Promise.all([checkConnectedPlatforms(), getConversionHistory()]);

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

        if (historyResult.conversions) {
          setConversionHistory(historyResult.conversions);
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
      fetchPlaylists(sourcePlatform);
    }
  }, [sourcePlatform]);

  const fetchPlaylists = async (platform: string) => {
    setFetchingPlaylists(true);
    setError(null);
    try {
      const response = await axios.get(`/playlists/${platform}?limit=50`);
      setPlaylists(response.data.data || []);
    } catch (err) {
      console.error(`Error fetching ${platform} playlists:`, err);
      setError(`Could not load your ${SERVICES[asService(platform) ?? 'spotify'].label} playlists.`);
      setPlaylists([]);
    } finally {
      setFetchingPlaylists(false);
    }
  };

  const handleConvert = async () => {
    if (!sourcePlatform || !targetPlatform || !sourcePlaylistId.trim()) {
      setError('Choose a source, a destination and a playlist.');
      return;
    }

    if (sourcePlatform === targetPlatform) {
      setError('Source and destination must be different services.');
      return;
    }

    setConverting(true);
    setError(null);
    setConversionJob(null);

    try {
      const response = await axios.post('/convert', {
        source_playlist_id: sourcePlaylistId.trim(),
        source_platform: sourcePlatform,
        target_platform: targetPlatform,
        target_playlist_name: targetPlaylistName.trim() || undefined,
        target_playlist_description: targetPlaylistDescription.trim() || undefined,
      });

      setConversionJob(response.data.job);
      pollConversionStatus(response.data.job.id);
      invalidateConversionHistory();
    } catch (err) {
      console.error('Conversion error:', err);
      const errorData = (err as AxiosError)?.response?.data;
      const errorMessage = typeof errorData === 'string' ? errorData : (errorData as { message?: string })?.message || 'Could not start the conversion.';
      setError(errorMessage);
    } finally {
      setConverting(false);
    }
  };

  const pollConversionStatus = async (jobId: number) => {
    const poll = async () => {
      try {
        const response = await axios.get(`/convert/${jobId}`);
        const job = response.data.job;
        setConversionJob(job);

        if (isActive(job.status)) {
          setTimeout(poll, 10000);
        }
      } catch (err: unknown) {
        console.error('Error polling conversion status:', err);
      }
    };

    poll();
  };

  if (loading) {
    return (
      <MainLayout>
        <Head title="Convert" />
        <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground" role="status">
          <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading" />
        </div>
      </MainLayout>
    );
  }

  const connectedPlatformKeys = Object.keys(connectedPlatforms).filter((key) => connectedPlatforms[key]);
  const jobActive = !!conversionJob && isActive(conversionJob.status);
  const canConvert = !converting && !!sourcePlatform && !!targetPlatform && !!sourcePlaylistId.trim();

  return (
    <MainLayout>
      <Head title="Convert" />
      <PageHeader title="Convert" description="Copy a playlist from one service to another. Tracks that cannot be found are counted, not guessed." />

      {connectedPlatformKeys.length === 0 ? (
        <NoPlatformsConnect />
      ) : (
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <RouteStrip from={asService(sourcePlatform)} to={asService(targetPlatform)} live={converting || jobActive} />

            {error && !converting && <AlertComponent type="error" message={error} className="mt-6" />}

            <div className="mt-8 space-y-8">
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>From</Label>
                  <PlatformDropdown
                    label="Source service"
                    connectedPlatformKeys={connectedPlatformKeys}
                    selectedPlatform={sourcePlatform}
                    onSelectPlatform={(platform) => {
                      setSourcePlatform(platform);
                      setSourcePlaylistId('');
                      setPlaylists([]);
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label>To</Label>
                  <PlatformDropdown label="Destination service" connectedPlatformKeys={connectedPlatformKeys} selectedPlatform={targetPlatform} onSelectPlatform={setTargetPlatform} />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Playlist</Label>
                {fetchingPlaylists ? (
                  <div className="flex h-10 items-center text-muted-foreground" role="status">
                    <Loader2 className="h-4 w-4 animate-spin" aria-label="Loading playlists" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <PlaylistDropdown playlists={playlists} selectedPlaylistId={sourcePlaylistId.startsWith('http') ? '' : sourcePlaylistId} onSelectPlaylist={setSourcePlaylistId} placeholder="Choose from your playlists" />
                    <Input type="text" aria-label="Playlist link" placeholder="Or paste a playlist link" onChange={(e) => setSourcePlaylistId(e.target.value)} />
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="target-name">New playlist (optional)</Label>
                <Input id="target-name" type="text" placeholder="Name. Leave empty to reuse the original." value={targetPlaylistName} onChange={(e) => setTargetPlaylistName(e.target.value)} />
                <textarea
                  aria-label="New playlist description"
                  placeholder="Description. Leave empty to reuse the original."
                  value={targetPlaylistDescription}
                  onChange={(e) => setTargetPlaylistDescription(e.target.value)}
                  rows={3}
                  className="w-full border border-input bg-card px-3 py-2 text-sm placeholder:text-muted-foreground"
                />
              </div>

              <Button onClick={handleConvert} disabled={!canConvert} size="lg">
                {converting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Starting...
                  </>
                ) : (
                  'Convert playlist'
                )}
              </Button>
            </div>
          </div>

          <div className="space-y-10 lg:col-span-5 lg:col-start-8">
            {conversionJob && (
              <section aria-live="polite">
                <h2 className="text-xl font-bold">{conversionJob.source_playlist.name}</h2>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                  {asService(conversionJob.source_playlist.platform) && <ServiceMark id={asService(conversionJob.source_playlist.platform)!} />}
                  <span aria-hidden>to</span>
                  {asService(conversionJob.target_platform) ? <ServiceMark id={asService(conversionJob.target_platform)!} /> : conversionJob.target_platform}
                </p>

                <p className="mt-6 flex items-center gap-2 font-medium">
                  {jobActive && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                  {STATUS_TEXT[conversionJob.status] ?? conversionJob.status}
                  <span className="text-muted-foreground">{conversionJob.progress_percentage}%</span>
                </p>
                <div className="mt-2 h-1 bg-secondary" role="progressbar" aria-valuenow={conversionJob.progress_percentage} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full bg-primary transition-[width]" style={{ width: `${conversionJob.progress_percentage}%` }} />
                </div>

                <div className="mt-6">
                  <Tally job={conversionJob} />
                </div>

                {conversionJob.status === 'completed' && conversionJob.target_playlist_id && (
                  <AlertComponent type="success" className="mt-6" message={`Your playlist is on ${SERVICES[asService(conversionJob.target_platform) ?? 'spotify'].label}.`} />
                )}
                {conversionJob.status === 'failed' && <AlertComponent type="error" className="mt-6" message="The conversion failed. Check that both services are still connected, then try again." />}
              </section>
            )}

            {conversionHistory.length > 0 && (
              <section>
                <h2 className="text-xl font-bold">Past conversions</h2>
                <ul className="mt-4 divide-y divide-border border-y border-border">
                  {conversionHistory.map((job) => (
                    <li key={job.id} className="py-3 text-sm">
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="truncate font-medium">{job.source_playlist.name}</span>
                        <span className="shrink-0 text-muted-foreground">{new Date(job.created_at).toLocaleDateString()}</span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-4 text-muted-foreground">
                        <span className="flex flex-wrap items-center gap-x-2">
                          {asService(job.source_playlist.platform) ? <ServiceMark id={asService(job.source_playlist.platform)!} /> : job.source_playlist.platform}
                          <span aria-hidden>to</span>
                          {asService(job.target_platform) ? <ServiceMark id={asService(job.target_platform)!} /> : job.target_platform}
                        </span>
                        <span className="shrink-0">
                          {STATUS_TEXT[job.status] ?? job.status}, {job.matched_tracks}/{job.total_tracks} matched
                        </span>
                      </div>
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

export default Convert;
