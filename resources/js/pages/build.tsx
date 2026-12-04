import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Field } from '@/components/user/AuthShell';
import AlertComponent from '@/components/user/AlertComponent';
import PageHeader from '@/components/user/PageHeader';
import ServiceMark, { SERVICES, ServiceId } from '@/components/user/ServiceMark';
import TrackSearchSection from '@/components/user/TrackSearchSection';
import MainLayout from '@/layouts/MainLayout';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Loader2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface Track {
  id: string;
  name: string;
  artist: string;
  platform: 'spotify' | 'youtube' | 'deezer';
  track_id: string;
}

interface BuildJob {
  id: number;
  status: string;
  playlist_name: string;
  selected_platforms: string[];
  results: Record<string, unknown>;
  error_message: string;
  created_at: string;
  updated_at: string;
}

const STATUS_TEXT: Record<string, string> = {
  pending: 'Waiting to start',
  processing: 'Building',
  completed: 'Done',
  failed: 'Failed',
};

const PLATFORMS: ServiceId[] = ['spotify', 'youtube', 'deezer'];

export default function Build() {
  const [selectedTracks, setSelectedTracks] = useState<Track[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [buildJobs, setBuildJobs] = useState<BuildJob[]>([]);
  const [loading, setLoading] = useState(true);

  const [playlistName, setPlaylistName] = useState('');
  const [playlistDescription, setPlaylistDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadBuildJobs();
  }, []);

  const loadBuildJobs = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/builder/jobs');
      setBuildJobs(response.data.jobs.data);
    } catch (error) {
      console.error('Failed to load build jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const addTrack = (track: Track) => {
    if (selectedTracks.length >= 5) return;
    if (!selectedTracks.find((t) => t.id === track.id)) {
      setSelectedTracks([...selectedTracks, track]);
    }
  };

  const removeTrack = (trackId: string) => {
    setSelectedTracks(selectedTracks.filter((t) => t.id !== trackId));
  };

  const handlePlatformChange = (platform: string, checked: boolean) => {
    setSelectedPlatforms(checked ? [...selectedPlatforms, platform] : selectedPlatforms.filter((p) => p !== platform));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const errors: Record<string, string> = {};
    if (!playlistName.trim()) {
      errors.playlist_name = 'Enter a name for the playlist.';
    }
    if (selectedTracks.length === 0) {
      errors.tracks = 'Add at least one track.';
    }
    if (selectedPlatforms.length === 0) {
      errors.platforms = 'Choose at least one service.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post('/builder', {
        playlist_name: playlistName,
        playlist_description: playlistDescription,
        selected_platforms: selectedPlatforms,
        selected_tracks: selectedTracks.map((track) => ({
          track_id: track.track_id,
          platform: track.platform,
        })),
      });

      setPlaylistName('');
      setPlaylistDescription('');
      setSelectedTracks([]);
      setSelectedPlatforms([]);
      loadBuildJobs();
    } catch (error) {
      console.error('Build failed:', error);
      setFormErrors({ submit: 'Could not build the playlist. Try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <Head title="Build" />
        <div className="flex min-h-[40vh] items-center justify-center text-muted-foreground" role="status">
          <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Head title="Build" />
      <PageHeader title="Build" description="Pick a handful of tracks and create the same playlist on every service you choose." />

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <form onSubmit={handleSubmit} className="space-y-8 lg:col-span-7">
          {formErrors.submit && <AlertComponent type="error" message={formErrors.submit} />}

          <div className="space-y-5">
            <Field id="playlist-name" label="Playlist name" error={formErrors.playlist_name}>
              <Input id="playlist-name" type="text" value={playlistName} onChange={(e) => setPlaylistName(e.target.value)} />
            </Field>
            <div className="space-y-2">
              <Label htmlFor="playlist-description">Description (optional)</Label>
              <textarea
                id="playlist-description"
                value={playlistDescription}
                onChange={(e) => setPlaylistDescription(e.target.value)}
                rows={3}
                className="w-full border border-input bg-card px-3 py-2 text-sm"
              />
            </div>
          </div>

          <fieldset>
            <legend className="text-lg font-bold">Create it on</legend>
            <ul className="mt-3 divide-y divide-border border-y border-border">
              {PLATFORMS.map((platform) => (
                <li key={platform}>
                  <label className="flex cursor-pointer items-center gap-3 py-3 hover:bg-accent">
                    <Checkbox checked={selectedPlatforms.includes(platform)} onCheckedChange={(v) => handlePlatformChange(platform, v === true)} aria-label={SERVICES[platform].label} />
                    <ServiceMark id={platform} />
                  </label>
                </li>
              ))}
            </ul>
            {formErrors.platforms && (
              <p role="alert" className="mt-2 text-sm text-destructive">
                {formErrors.platforms}
              </p>
            )}
          </fieldset>

          <TrackSearchSection selectedPlatforms={selectedPlatforms} selectedTracks={selectedTracks} onAddTrack={addTrack} onRemoveTrack={removeTrack} maxTracks={5} />
          {formErrors.tracks && (
            <p role="alert" className="text-sm text-destructive">
              {formErrors.tracks}
            </p>
          )}

          <Button type="submit" size="lg" disabled={isSubmitting || selectedTracks.length === 0 || selectedPlatforms.length === 0}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Building...
              </>
            ) : (
              'Build playlist'
            )}
          </Button>
        </form>

        {buildJobs.length > 0 && (
          <section className="lg:col-span-4 lg:col-start-9">
            <h2 className="text-xl font-bold">Past builds</h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {buildJobs.map((job) => (
                <li key={job.id} className="py-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="truncate font-medium">{job.playlist_name}</span>
                    <span className="shrink-0 text-muted-foreground">{new Date(job.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-muted-foreground">
                    <span className="flex flex-wrap items-center gap-x-3">
                      {job.selected_platforms.map((p) => (p in SERVICES ? <ServiceMark key={p} id={p as ServiceId} /> : <span key={p}>{p}</span>))}
                    </span>
                    <span>{STATUS_TEXT[job.status] ?? job.status}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </MainLayout>
  );
}
