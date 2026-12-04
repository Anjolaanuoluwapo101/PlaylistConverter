import AlertComponent from '@/components/user/AlertComponent';
import { Field } from '@/components/user/AuthShell';
import ConfirmationModal from '@/components/user/ConfirmationModal';
import PageHeader from '@/components/user/PageHeader';
import ServiceMark, { ServiceId } from '@/components/user/ServiceMark';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MainLayout from '@/layouts/MainLayout';
import { checkConnectedPlatforms } from '@/utils/checkstatus';
import { useForm } from '@inertiajs/react';
import axios from 'axios';
import React, { ReactNode, useEffect, useState } from 'react';

interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
}

interface Props {
    auth: {
        user: User;
    };
    mustVerifyEmail: boolean;
    status?: string;
}

type AlertState = { type: 'success' | 'error' | 'warning' | 'info'; message: string } | null;

const PLATFORMS: ServiceId[] = ['spotify', 'youtube', 'deezer'];

/** One ruled row: what it is on the left, the controls on the right. */
function Section({ title, description, children, danger = false }: { title: string; description: string; children: ReactNode; danger?: boolean }) {
    return (
        <section className="grid gap-6 border-t border-border py-10 md:grid-cols-12 md:gap-8">
            <div className="md:col-span-4">
                <h2 className={`text-xl font-bold ${danger ? 'text-destructive' : ''}`}>{title}</h2>
                <p className="mt-2 max-w-[38ch] text-muted-foreground">{description}</p>
            </div>
            <div className="md:col-span-7 md:col-start-6">{children}</div>
        </section>
    );
}

/** A labelled action: text on the left, one button on the right. */
function ActionRow({ title, description, children }: { title: string; description: string; children: ReactNode }) {
    return (
        <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div>
                <p className="font-medium">{title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{description}</p>
            </div>
            <div className="shrink-0">{children}</div>
        </div>
    );
}

export default function Profile({ auth, mustVerifyEmail, status }: Props) {
    const [connectedPlatforms, setConnectedPlatforms] = useState<Record<string, boolean>>({});
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [confirmAction, setConfirmAction] = useState<() => void>(() => {});
    const [profileUpdateSuccess, setProfileUpdateSuccess] = useState(false);
    const [passwordAlert, setPasswordAlert] = useState<AlertState>(null);

    const { data, setData, errors, processing, recentlySuccessful } = useForm({
        name: auth.user.name,
        email: auth.user.email,
    });

    useEffect(() => {
        const fetchConnectedPlatforms = async () => {
            const result = await checkConnectedPlatforms();
            if (result && result.connected_platforms) {
                setConnectedPlatforms(result.connected_platforms);
            }
        };
        fetchConnectedPlatforms();
    }, []);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        axios
            .patch('/settings/profile', {
                name: data.name,
                email: data.email,
            })
            .then((response) => {
                if (response.data.status == 200) {
                    setProfileUpdateSuccess(true);
                    setTimeout(() => setProfileUpdateSuccess(false), 3000);
                }
            });
    };

    const handleDisconnectPlatform = async (platform: string) => {
        try {
            await axios.post(`/platforms/${platform}/disconnect`);
            setConnectedPlatforms((prev) => ({ ...prev, [platform]: false }));
        } catch (error) {
            console.error(`Failed to disconnect ${platform}:`, error);
        }
    };

    const handleRevokeTokens = async () => {
        try {
            await axios.post('/user/tokens/revoke');
        } catch (error) {
            console.error('Failed to revoke tokens:', error);
        }
    };

    const handleTotalLogout = async () => {
        try {
            await axios.post('/user/logout-all');
            window.location.href = '/login';
        } catch (error) {
            console.error('Failed to logout from all devices:', error);
        }
    };

    const handleDeleteAccount = async () => {
        try {
            await axios.delete('/user/delete');
            window.location.href = '/';
        } catch (error) {
            console.error('Failed to delete account:', error);
        }
    };

    const confirmActionHandler = (action: () => void) => {
        setConfirmAction(() => action);
        setShowConfirmModal(true);
    };

    const submitPassword = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const currentPassword = formData.get('current_password') as string;
        const password = formData.get('password') as string;
        const passwordConfirmation = formData.get('password_confirmation') as string;

        if (password !== passwordConfirmation) {
            setPasswordAlert({ type: 'error', message: 'New password and confirmation do not match.' });
            return;
        }

        axios
            .put('/settings/password', {
                current_password: currentPassword,
                password,
                password_confirmation: passwordConfirmation,
            })
            .then(() => {
                setPasswordAlert({ type: 'success', message: 'Password updated successfully.' });
                setTimeout(() => setPasswordAlert(null), 3000);
            })
            .catch((error) => {
                const serverErrors = error.response?.data?.errors;
                if (serverErrors?.current_password) {
                    setPasswordAlert({ type: 'error', message: 'Current password is incorrect.' });
                } else if (serverErrors?.password) {
                    setPasswordAlert({ type: 'error', message: serverErrors.password[0] });
                } else {
                    setPasswordAlert({ type: 'error', message: 'Failed to update password. Please try again.' });
                }
                setTimeout(() => setPasswordAlert(null), 5000);
            });
    };

    return (
        <MainLayout>
            <PageHeader title="Settings" description="Your account, your connected services and your sessions." />

            <Section title="Profile" description="Your name, and the email address your account uses.">
                <form onSubmit={submit} className="space-y-6">
                    {profileUpdateSuccess && <AlertComponent type="success" message="Profile updated." />}
                    <div className="grid gap-6 sm:grid-cols-2">
                        <Field id="name" label="Name" error={errors.name}>
                            <Input id="name" name="name" type="text" value={data.name} onChange={(e) => setData('name', e.target.value)} />
                        </Field>
                        <Field id="email" label="Email" error={errors.email}>
                            <Input id="email" name="email" type="email" value={data.email} disabled />
                        </Field>
                    </div>

                    {mustVerifyEmail && auth.user.email_verified_at === null && (
                        <button type="button" className="block w-full text-left" onClick={() => axios.post('/email/verification-notification')}>
                            <AlertComponent message="Your email address is unverified. Select this to send a verification link." type="warning" />
                        </button>
                    )}

                    {status === 'verification-link-sent' && (
                        <AlertComponent message="A new verification link was sent to your email address." type="success" />
                    )}

                    <div className="flex items-center gap-4">
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Saving...' : 'Save changes'}
                        </Button>
                        {recentlySuccessful && <p className="text-sm text-muted-foreground">Saved.</p>}
                    </div>
                </form>
            </Section>

            <Section title="Password" description="Use a long, random password that you do not use anywhere else.">
                <form onSubmit={submitPassword} className="space-y-6">
                    {passwordAlert && <AlertComponent type={passwordAlert.type} message={passwordAlert.message} />}
                    <Field id="current_password" label="Current password">
                        <Input id="current_password" name="current_password" type="password" autoComplete="current-password" required />
                    </Field>
                    <div className="grid gap-6 sm:grid-cols-2">
                        <Field id="password" label="New password">
                            <Input id="password" name="password" type="password" autoComplete="new-password" required />
                        </Field>
                        <Field id="password_confirmation" label="Confirm new password">
                            <Input id="password_confirmation" name="password_confirmation" type="password" autoComplete="new-password" required />
                        </Field>
                    </div>
                    <Button type="submit">Update password</Button>
                </form>
            </Section>

            <Section title="Connected services" description="Disconnecting a service does not delete anything on it.">
                <ul className="divide-y divide-border border-y border-border">
                    {PLATFORMS.map((id) => {
                        const isConnected = !!connectedPlatforms[id];
                        return (
                            <li key={id} className="flex items-center justify-between gap-4 py-4">
                                <div>
                                    <ServiceMark id={id} className="font-medium" />
                                    <p className="mt-1 pl-[1.125rem] text-sm text-muted-foreground">{isConnected ? 'Connected' : 'Not connected'}</p>
                                </div>
                                {isConnected && (
                                    <Button variant="outline" size="sm" onClick={() => confirmActionHandler(() => handleDisconnectPlatform(id))}>
                                        Disconnect
                                    </Button>
                                )}
                            </li>
                        );
                    })}
                </ul>
            </Section>

            <Section title="Sessions and tokens" description="Sign out of other places where you are logged in.">
                <div className="divide-y divide-border">
                    <ActionRow title="Revoke all API tokens" description="Signs out every application that uses your API tokens.">
                        <Button variant="outline" onClick={() => confirmActionHandler(handleRevokeTokens)} disabled>
                            Revoke tokens
                        </Button>
                    </ActionRow>
                    <ActionRow title="Log out everywhere" description="Ends your session on every device and browser, including this one.">
                        <Button variant="outline" onClick={() => confirmActionHandler(handleTotalLogout)}>
                            Log out everywhere
                        </Button>
                    </ActionRow>
                </div>
            </Section>

            <Section title="Delete account" description="This cannot be undone." danger>
                <ActionRow title="Delete your account" description="Your account and its saved data are removed permanently.">
                    <Button variant="destructive" onClick={() => confirmActionHandler(handleDeleteAccount)}>
                        Delete account
                    </Button>
                </ActionRow>
            </Section>

            <ConfirmationModal
                isOpen={showConfirmModal}
                onConfirm={() => {
                    confirmAction();
                    setShowConfirmModal(false);
                }}
                onCancel={() => setShowConfirmModal(false)}
                title="Are you sure?"
                message="This action starts as soon as you confirm."
                confirmText="Confirm"
                cancelText="Cancel"
            />
        </MainLayout>
    );
}
