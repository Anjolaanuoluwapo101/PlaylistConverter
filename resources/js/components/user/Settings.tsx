import React from 'react';
import { User } from 'lucide-react';
import { Link } from '@inertiajs/react';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

export default function Settings({ isOpen, onClose }: Props) {
    if (!isOpen) {
        return null;
    }

    return (
        <div className="absolute bottom-full right-0 z-50 mb-2 w-56 border border-input bg-card">
            <div className="p-1">
                <div className="border-b border-border px-3 py-2">
                    <div className="flex items-center gap-2">
                        <span className="font-semibold">Settings</span>
                    </div>
                </div>
                <div className="p-1 space-y-1">
                    <Link
                        href="/settings/profile"
                        className="w-full flex items-center gap-3 px-3 py-2 text-left text-sm hover:bg-accent"
                        onClick={onClose}
                    >
                        <div className="p-1.5 bg-secondary">
                            <User className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <span className="font-medium">Profile</span>
                    </Link>
                </div>
            </div>
        </div>
    );
}
