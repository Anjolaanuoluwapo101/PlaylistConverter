import { Head, Link, usePage } from '@inertiajs/react';
import MainLayout from '@/layouts/MainLayout';
import RouteStrip from '@/components/user/RouteStrip';
import MatchMark, { MATCH_LABEL, MatchState } from '@/components/user/MatchMark';
import { type SharedData } from '@/types';

const example: { artist: string; title: string; length: string; state: MatchState }[] = [
    { artist: 'Khruangbin', title: 'Maria También', length: '4:49', state: 'matched' },
    { artist: 'Little Simz', title: 'Gorilla', length: '3:35', state: 'matched' },
    { artist: 'Cleo Sol', title: 'Rose in the Dark', length: '3:56', state: 'uncertain' },
    { artist: 'Nubya Garcia', title: 'Source', length: '6:12', state: 'missing' },
];

const jobs = [
    { name: 'Convert', text: 'Copy a playlist from one service to another. You review the matches first, then it is created.' },
    { name: 'Sync', text: 'Keep two copies of a playlist in step. Tracks added on one side are added on the other.' },
    { name: 'Build', text: 'Search across services and put together a new playlist on whichever one you pick.' },
];

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <MainLayout>
            <Head title="Move playlists between Spotify, YouTube and Deezer" />

            <section className="grid gap-10 lg:grid-cols-12 lg:gap-12">
                <div className="lg:col-span-6">
                    <h1 className="text-5xl font-extrabold leading-[1.02] sm:text-6xl">Move a playlist to another service.</h1>
                    <p className="mt-6 max-w-[34ch] text-lg text-muted-foreground">
                        Connect Spotify, YouTube and Deezer. Tracks that cannot be found are counted, not guessed.
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-4">
                        <Link
                            href={auth.user ? '/dashboard' : '/register'}
                            className="rounded-sm bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
                        >
                            {auth.user ? 'Connect your accounts' : 'Create an account'}
                        </Link>
                        {!auth.user && (
                            <Link href="/login" className="text-sm font-medium underline underline-offset-4">
                                Log in
                            </Link>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-6" aria-label="Example of a conversion">
                    <RouteStrip from="spotify" to="youtube" live />
                    <ul className="divide-y divide-border border-b border-border">
                        {example.map((t) => (
                            <li key={t.title} className="grid grid-cols-[1.5rem_1fr_auto] items-center gap-3 py-3">
                                <MatchMark state={t.state} className={t.state === 'missing' ? 'text-destructive' : t.state === 'uncertain' ? 'text-foreground' : 'text-primary'} />
                                <div className="min-w-0">
                                    <div className="truncate font-medium">{t.title}</div>
                                    <div className="truncate text-sm text-muted-foreground">{t.artist}</div>
                                </div>
                                <div className="text-right text-sm text-muted-foreground">
                                    <div>{t.length}</div>
                                    <div>{MATCH_LABEL[t.state]}</div>
                                </div>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-3 text-sm text-muted-foreground">Example. 2 matched, 1 to check, 1 not found.</p>
                </div>
            </section>

            <section className="mt-20 border-t border-border">
                {jobs.map((j) => (
                    <div key={j.name} className="grid gap-2 border-b border-border py-6 sm:grid-cols-12 sm:gap-8">
                        <h2 className="text-2xl font-bold sm:col-span-3">{j.name}</h2>
                        <p className="max-w-[60ch] text-muted-foreground sm:col-span-9">{j.text}</p>
                    </div>
                ))}
            </section>
        </MainLayout>
    );
}
