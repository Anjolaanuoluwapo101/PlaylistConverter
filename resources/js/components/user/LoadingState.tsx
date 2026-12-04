import { Loader2 } from 'lucide-react';
import React from 'react';

const LoadingState: React.FC = () => (
  <div className="flex items-center gap-3 py-12 text-muted-foreground" role="status">
    <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
    <span>Loading playlists...</span>
  </div>
);

export default LoadingState;
