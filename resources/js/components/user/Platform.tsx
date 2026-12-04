import { Button } from '@/components/ui/button';
import { checkConnectedPlatforms } from '@/utils/checkstatus';
import { Loader2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import ServiceMark, { ServiceId } from './ServiceMark';

const PLATFORMS: ServiceId[] = ['spotify', 'youtube', 'deezer'];

const Platform: React.FC = () => {
  const [connectedPlatforms, setConnectedPlatforms] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const result = await checkConnectedPlatforms();
      if (result && result.connected_platforms) {
        setConnectedPlatforms(result.connected_platforms);
      }
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center text-muted-foreground" role="status">
        <Loader2 className="h-6 w-6 animate-spin" aria-label="Loading" />
      </div>
    );
  }

  return (
    <section>
      <h2 className="text-2xl font-bold">Your services</h2>
      <p className="mt-2 max-w-[56ch] text-muted-foreground">Connect the accounts you want to move playlists between. You sign in on the service itself, so we never see your password.</p>

      <ul className="mt-6 divide-y divide-border border-y border-border">
        {PLATFORMS.map((id) => {
          const connected = Boolean(connectedPlatforms[id]);
          return (
            <li key={id} className="flex items-center justify-between gap-4 py-4">
              <div>
                <ServiceMark id={id} className="text-lg font-medium" />
                <p className="mt-1 pl-[1.125rem] text-sm text-muted-foreground">{connected ? 'Connected' : 'Not connected'}</p>
              </div>
              {!connected && (
                <Button variant="outline" onClick={() => (window.location.href = `/platforms/${id}/connect`)}>
                  Connect
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default Platform;
