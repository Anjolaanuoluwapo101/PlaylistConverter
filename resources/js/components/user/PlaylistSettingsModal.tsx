import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import PlaylistSettingsSection from './PlaylistSettingsSection';

interface PlaylistSettingsModalProps {
  isOpen: boolean;
  platform: string;
  playlistId: string;
  playlistName: string;
  onClose: () => void;
  onSettingsUpdated?: () => void;
}

const PlaylistSettingsModal: React.FC<PlaylistSettingsModalProps> = ({
  isOpen,
  platform,
  playlistId,
  playlistName,
  onClose,
  onSettingsUpdated
}) => {
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!isOpen) {
      // Reset success state when modal is closed
      setShowSuccess(false);
      setSuccessMessage('');
    }
  }, [isOpen]);

  const handleSettingsUpdated = () => {
    // Show success message
    setShowSuccess(true);
    setSuccessMessage('Playlist settings updated successfully');
    
    // Call parent callback if provided
    if (onSettingsUpdated) {
      onSettingsUpdated();
    }
    
    // Hide success message after 2 seconds
    setTimeout(() => {
      setShowSuccess(false);
      setSuccessMessage('');
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4" role="dialog" aria-modal="true" aria-label={`Settings for ${playlistName}`}>
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-border bg-background">
        {/* Modal header */}
        <div className="flex items-center justify-between border-b border-border p-4">
          <h3 className="truncate text-lg font-semibold">
            Settings for {playlistName}
          </h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Success message */}
        {showSuccess && (
          <div className="border-b border-border bg-accent p-4" role="status">
            <p className="font-medium">{successMessage}</p>
          </div>
        )}

        {/* Modal content */}
        <div className="p-6">
          <PlaylistSettingsSection
            platform={platform}
            playlistId={playlistId}
            onSettingsUpdated={handleSettingsUpdated}
          />
        </div>
      </div>
    </div>
  );
};

export default PlaylistSettingsModal;