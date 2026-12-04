import { cn } from '@/lib/utils';
import { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import { LoaderCircle } from 'lucide-react';

interface AuthShellProps {
    title: string;
    description?: string;
    children: ReactNode;
    /** Secondary line under the form, e.g. a link to the other auth page. */
    footer?: ReactNode;
    /** Optional notice above the form (status messages, alerts). */
    notice?: ReactNode;
}

/**
 * Shared frame for every auth page: the heading sits on the left,
 * the form on the right, divided by a single rule. Stacks on small screens.
 */
export default function AuthShell({ title, description, children, footer, notice }: AuthShellProps) {
    return (
        <div className="grid gap-10 py-4 md:grid-cols-12 md:gap-8 md:py-10">
            <header className="md:col-span-5">
                <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl">{title}</h1>
                {description && (
                    <p className="mt-5 max-w-[42ch] text-lg text-muted-foreground">{description}</p>
                )}
            </header>

            <div className="md:col-span-5 md:col-start-8 md:border-l md:border-border md:pl-10">
                {notice && <div className="mb-6">{notice}</div>}
                {children}
                {footer && <div className="mt-8 border-t border-border pt-5 text-sm text-muted-foreground">{footer}</div>}
            </div>
        </div>
    );
}

interface FieldProps {
    id: string;
    label: string;
    error?: string;
    /** Content aligned to the right of the label, e.g. a "Forgot password?" link. */
    aside?: ReactNode;
    children: ReactNode;
    className?: string;
}

export function Field({ id, label, error, aside, children, className }: FieldProps) {
    return (
        <div className={cn('space-y-2', className)}>
            <div className="flex items-baseline justify-between gap-4">
                <Label htmlFor={id}>{label}</Label>
                {aside}
            </div>
            {children}
            <InputError message={error} />
        </div>
    );
}

/** Success text shown above a form (for example "A reset link was sent"). */
export function StatusMessage({ children }: { children: ReactNode }) {
    return (
        <p role="status" className="border-l-2 border-primary bg-accent px-4 py-3 text-sm text-foreground">
            {children}
        </p>
    );
}

/** Label for a submit button that swaps to a spinner while processing. */
export function Busy({ busy, idle, working }: { busy: boolean; idle: string; working: string }) {
    return busy ? (
        <span className="flex items-center justify-center gap-2">
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden />
            {working}
        </span>
    ) : (
        <>{idle}</>
    );
}
