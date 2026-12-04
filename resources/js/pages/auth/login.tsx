import AuthenticatedSessionController from '@/actions/App/Http/Controllers/Auth/AuthenticatedSessionController';
import AlertComponent from '@/components/user/AlertComponent';
import AuthShell, { Busy, Field, StatusMessage } from '@/components/user/AuthShell';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import MainLayout from '@/layouts/MainLayout';
import { register } from '@/routes';
import { request } from '@/routes/password';
import { Form, Head } from '@inertiajs/react';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
}

export default function Login({ status, canResetPassword }: LoginProps) {
    const onRender = window.location.href.includes('onrender');

    return (
        <MainLayout>
            <Head title="Log in" />
            <AuthShell
                title="Log in"
                description="Pick up where you left off with your connected accounts."
                notice={
                    (status || onRender) && (
                        <div className="space-y-3">
                            {status && <StatusMessage>{status}</StatusMessage>}
                            {onRender && (
                                <AlertComponent type="info" message="Render free tier does not support email verification." />
                            )}
                        </div>
                    )
                }
                footer={
                    <>
                        No account yet?{' '}
                        <TextLink href={register()} tabIndex={6}>
                            Create one
                        </TextLink>
                    </>
                }
            >
                <Form {...AuthenticatedSessionController.store.form()} resetOnSuccess={['password']} className="space-y-6">
                    {({ processing, errors }) => (
                        <>
                            <Field id="email" label="Email address" error={errors.email}>
                                <Input id="email" type="email" name="email" required autoFocus tabIndex={1} autoComplete="email" placeholder="email@example.com" />
                            </Field>

                            <Field
                                id="password"
                                label="Password"
                                error={errors.password}
                                aside={
                                    canResetPassword && (
                                        <TextLink href={request()} className="text-sm" tabIndex={5}>
                                            Forgot password?
                                        </TextLink>
                                    )
                                }
                            >
                                <Input id="password" type="password" name="password" required tabIndex={2} autoComplete="current-password" />
                            </Field>

                            <div className="flex items-center gap-2">
                                <Checkbox id="remember" name="remember" tabIndex={3} />
                                <Label htmlFor="remember">Keep me logged in</Label>
                            </div>

                            <Button type="submit" className="w-full" tabIndex={4} disabled={processing} data-test="login-button">
                                <Busy busy={processing} idle="Log in" working="Logging in..." />
                            </Button>
                        </>
                    )}
                </Form>
            </AuthShell>
        </MainLayout>
    );
}
