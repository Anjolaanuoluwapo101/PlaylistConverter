import React from 'react';
import { SERVICES, ServiceId } from './ServiceMark';

interface EmptyPlaylistStateProps {
  platform: string;
}

const EmptyPlaylistState: React.FC<EmptyPlaylistStateProps> = ({ platform }) => {
  const label = platform in SERVICES ? SERVICES[platform as ServiceId].label : platform;
  return (
    <div className="border-y border-border py-12">
      <h3 className="text-2xl font-bold">No playlists yet</h3>
      <p className="mt-3 text-muted-foreground">There are no playlists on your {label} account.</p>
    </div>
  );
};

export default EmptyPlaylistState;
