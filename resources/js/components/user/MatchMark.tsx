import React from 'react';

export type MatchState = 'matched' | 'uncertain' | 'missing';

export const MATCH_LABEL: Record<MatchState, string> = {
    matched: 'Matched',
    uncertain: 'Check',
    missing: 'Not found',
};

/** Shape carries the meaning, so it reads without color: disc, half disc, ring. */
export default function MatchMark({ state, className = '' }: { state: MatchState; className?: string }) {
    return (
        <svg viewBox="0 0 16 16" width="16" height="16" role="img" aria-label={MATCH_LABEL[state]} className={className}>
            <circle cx="8" cy="8" r="6" fill={state === 'matched' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.75" />
            {state === 'uncertain' && <path d="M8 2a6 6 0 0 0 0 12z" fill="currentColor" />}
        </svg>
    );
}
