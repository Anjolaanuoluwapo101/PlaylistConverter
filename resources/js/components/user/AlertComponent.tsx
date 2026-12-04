import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';

interface AlertComponentProps {
    message: string;
    type?: 'warning' | 'info' | 'success' | 'error';
    className?: string;
}

const STYLES = {
    info: { Icon: Info, bar: 'border-primary', tint: 'bg-accent' },
    success: { Icon: CheckCircle, bar: 'border-spotify', tint: 'bg-secondary' },
    warning: { Icon: AlertTriangle, bar: 'border-foreground', tint: 'bg-secondary' },
    error: { Icon: XCircle, bar: 'border-destructive', tint: 'bg-secondary' },
} as const;

export default function AlertComponent({ message, type = 'info', className = '' }: AlertComponentProps) {
    const { Icon, bar, tint } = STYLES[type] ?? STYLES.info;

    return (
        <div role={type === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 border-l-2 px-4 py-3 ${bar} ${tint} ${className}`}>
            <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p className="text-sm text-foreground">{message}</p>
        </div>
    );
}
