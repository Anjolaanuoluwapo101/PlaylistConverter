import React from 'react';
import ServiceMark, { ServiceId } from './ServiceMark';

type Props = {
    from?: ServiceId | null;
    to?: ServiceId | null;
    live?: boolean;
};

/** Source ──── destination. Shown at the top of convert, sync and build. */
export default function RouteStrip({ from, to, live = false }: Props) {
    const end = (id: ServiceId | null | undefined, empty: string) =>
        id ? <ServiceMark id={id} /> : <span className="text-muted-foreground">{empty}</span>;

    return (
        <div
            className="flex items-center gap-4 border-y border-border py-3 text-sm font-medium"
            role="group"
            aria-label={`Route: ${from ?? 'no source'} to ${to ?? 'no destination'}`}
        >
            <div className="min-w-24">{end(from, 'Source')}</div>
            <div className="relative h-px flex-1 bg-border">
                <div
                    data-live={live && !!from && !!to}
                    className="route-line absolute inset-0 bg-primary"
                    style={{ transform: from && to ? 'scaleX(1)' : 'scaleX(0)' }}
                />
            </div>
            <div className="min-w-24 text-right">{end(to, 'Destination')}</div>
        </div>
    );
}
