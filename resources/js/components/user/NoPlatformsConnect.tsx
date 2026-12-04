import { router } from '@inertiajs/react';
import React from 'react';
import { Button } from '@/components/ui/button';

const NoPlatformsConnect: React.FC = () => (
  <div className="border-y border-border py-12">
    <h2 className="text-2xl font-bold">No services connected</h2>
    <p className="mt-3 max-w-[48ch] text-muted-foreground">Connect Spotify, YouTube or Deezer to see your playlists here.</p>
    <Button className="mt-6" onClick={() => router.visit('/dashboard')}>
      Connect a service
    </Button>
  </div>
);

export default NoPlatformsConnect;
