import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import SettingsWrapper from './SettingsWrapper';

type NavItem = {
    title: string;
    uri: string;
    icon?: React.ComponentType<{ className?: string }>;
};

export default function NavBar({ items }: { items: NavItem[] }) {
    const [open, setOpen] = useState(false);
    const { url } = usePage();
    const current = (uri: string) => url === uri || url.startsWith(uri + '/') || url.startsWith(uri + '?');

    const link = (item: NavItem, extra = '') => (
        <Link
            key={item.uri}
            href={item.uri}
            onClick={() => setOpen(false)}
            aria-current={current(item.uri) ? 'page' : undefined}
            className={`border-b-2 py-1 text-sm font-medium transition-colors ${
                current(item.uri) ? 'border-primary text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
            } ${extra}`}
        >
            {item.title}
        </Link>
    );

    return (
        <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
            <div className="flex h-14 items-center gap-8 px-5 sm:px-10 lg:px-12">
                <Link href="/" className="text-lg font-extrabold tracking-tight">
                    PlaylistConverter
                </Link>
                <nav className="hidden flex-1 items-center gap-6 md:flex" aria-label="Main">
                    {items.map((i) => link(i))}
                </nav>
                <div className="ml-auto hidden md:block">
                    <SettingsWrapper />
                </div>
                <button
                    className="ml-auto p-2 md:hidden"
                    onClick={() => setOpen(!open)}
                    aria-expanded={open}
                    aria-label={open ? 'Close menu' : 'Open menu'}
                >
                    {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </button>
            </div>
            {open && (
                <nav className="flex flex-col gap-4 border-t border-border px-4 py-4 md:hidden" aria-label="Main">
                    {items.map((i) => link(i, 'w-fit'))}
                    <SettingsWrapper showText />
                </nav>
            )}
        </header>
    );
}
