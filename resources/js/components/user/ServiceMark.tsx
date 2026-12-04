import React from 'react';

export type ServiceId = 'spotify' | 'youtube' | 'deezer';

export const SERVICES: Record<ServiceId, { label: string; color: string }> = {
    spotify: { label: 'Spotify', color: 'var(--spotify)' },
    youtube: { label: 'YouTube', color: 'var(--youtube)' },
    deezer: { label: 'Deezer', color: 'var(--deezer)' },
};

/** A service's own color as a small disc, always paired with its name. */
export default function ServiceMark({ id, showName = true, className = '' }: { id: ServiceId; showName?: boolean; className?: string }) {
    const s = SERVICES[id];
    return (
        <span className={`inline-flex items-center gap-2 ${className}`}>
            <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} />
            <span className={showName ? '' : 'sr-only'}>{s.label}</span>
        </span>
    );
}
