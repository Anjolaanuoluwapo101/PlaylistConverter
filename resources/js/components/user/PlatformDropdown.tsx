import { ChevronDown } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import ServiceMark, { SERVICES, ServiceId } from './ServiceMark';

interface PlatformDropdownProps {
  connectedPlatformKeys: string[];
  selectedPlatform: string;
  onSelectPlatform: (platform: string) => void;
  label?: string;
}

const isService = (key: string): key is ServiceId => key in SERVICES;

const PlatformDropdown: React.FC<PlatformDropdownProps> = ({ connectedPlatformKeys, selectedPlatform, onSelectPlatform, label = 'Platform' }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex h-10 w-full items-center justify-between gap-3 border border-input bg-card px-3 text-left text-sm hover:bg-secondary"
      >
        {isService(selectedPlatform) ? <ServiceMark id={selectedPlatform} /> : <span className="text-muted-foreground">Select a service</span>}
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>

      {open && (
        <ul role="listbox" aria-label={label} className="absolute top-full z-20 mt-1 w-full border border-input bg-card">
          {connectedPlatformKeys.filter(isService).map((key) => (
            <li key={key} role="option" aria-selected={key === selectedPlatform}>
              <button
                type="button"
                onClick={() => {
                  onSelectPlatform(key);
                  setOpen(false);
                }}
                className="flex h-10 w-full items-center px-3 text-left text-sm hover:bg-accent"
              >
                <ServiceMark id={key} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PlatformDropdown;
