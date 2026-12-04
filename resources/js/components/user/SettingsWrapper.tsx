import React, { useState } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import Settings from './Settings';

interface Props {
    showText?: boolean;
}

export default function SettingsWrapper({ showText = false }: Props) {
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    const buttonClassName = showText
        ? "flex w-full items-center gap-3 px-3 py-2.5 text-left text-muted-foreground hover:bg-accent hover:text-foreground"
        : "p-2 text-muted-foreground hover:bg-accent hover:text-foreground";

    return (
        <div className="relative">
            <button
                onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                className={buttonClassName}
            >
                <SettingsIcon className="h-5 w-5" />
                {showText && <span>Settings</span>}
                {!showText && <span className="sr-only">View settings</span>}
            </button>
            <Settings isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        </div>
    );
}