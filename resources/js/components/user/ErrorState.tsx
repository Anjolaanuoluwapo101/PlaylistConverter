import React, { useEffect } from 'react';

interface ErrorStateProps {
  error: string;
  onDismiss: () => void;
  duration?: number;
}

const ErrorState: React.FC<ErrorStateProps> = ({ error, onDismiss, duration = 2000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, [onDismiss, duration]);

  return (
    <p role="alert" className="border-l-2 border-destructive bg-destructive/10 px-4 py-3 font-medium text-destructive">
      {error}
    </p>
  );
};

export default ErrorState;
