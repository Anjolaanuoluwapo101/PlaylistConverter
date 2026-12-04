import NavBar from '@/components/user/NavBar';
import { NavBarData } from '@/utils/global';
import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import React from 'react';

const guestItems = [
    { title: 'Register', uri: '/register' },
    { title: 'Log in', uri: '/login' },
];

export default function MainLayout({ children }: { children: React.ReactNode }) {
    const { auth } = usePage<SharedData>().props;

    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <NavBar items={auth.user ? NavBarData : guestItems} />
            <main className="w-full flex-grow px-5 py-8 sm:px-10 sm:py-12 lg:px-12">{children}</main>
            <footer className="border-t border-border py-6 text-sm text-muted-foreground">
                <div className="px-5 sm:px-10 lg:px-12">PlaylistConverter &copy; {new Date().getFullYear()}</div>
            </footer>
        </div>
    );
}
