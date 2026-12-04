import PasswordResetLinkController from '@/actions/App/Http/Controllers/Auth/PasswordResetLinkController';
import AuthShell, { Busy, Field, StatusMessage } from '@/components/user/AuthShell';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MainLayout from '@/layouts/MainLayout';
import { login } from '@/routes';
import { Form, Head } from '@inertiajs/react';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <MainLayout>
            <Head title="Forgot password" />
            <AuthShell
                title="Forgot password"
                description="Enter your email and we will send you a link to choose a new one."
                notice={status && <StatusMessage>{status}</StatusMessage>}
                footer={
                    <>
                        Remembered it? <TextLink href={login()}>Back to log in</TextLink>
                    </>
                }
            >
                <Form {...PasswordResetLinkController.store.form()} className="space-y-6">
                    {({ processing, errors }) => (
                        <>
                            <Field id="email" label="Email address" error={errors.email}>
                                <Input id="email" type="email" name="email" autoComplete="off" autoFocus placeholder="email@example.com" />
                            </Field>
                            <Button className="w-full" disabled={processing} data-test="email-password-reset-link-button">
                                <Busy busy={processing} idle="Email reset link" working="Sending..." />
                            </Button>
                        </>
                    )}
                </Form>
            </AuthShell>
        </MainLayout>
    );
}
