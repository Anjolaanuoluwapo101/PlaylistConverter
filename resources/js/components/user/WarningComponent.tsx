import { AlertTriangle, Info } from 'lucide-react';
import React from 'react';

interface WarningComponentProps {
  message: string;
  type?: 'warning' | 'info';
  className?: string;
}

const WarningComponent: React.FC<WarningComponentProps> = ({ message, type = 'warning', className = '' }) => {
  const Icon = type === 'warning' ? AlertTriangle : Info;

  return (
    <div className={`my-4 flex items-start gap-3 border-l-2 border-primary bg-accent p-4 ${className}`} role="note">
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <p className="text-sm leading-relaxed">{message}</p>
    </div>
  );
};

export default WarningComponent;
