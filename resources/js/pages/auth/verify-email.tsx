import EmailVerificationNotificationController from '@/actions/App/Http/Controllers/Auth/EmailVerificationNotificationController';
import AuthShell, { Busy, StatusMessage } from '@/components/user/AuthShell';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import MainLayout from '@/layouts/MainLayout';
import { logout } from '@/routes';
import { Form, Head } from '@inertiajs/react';

export default function VerifyEmail({ status }: { status?: string }) {
    return (
        <MainLayout>
            <Head title="Verify your email" />
            <AuthShell
                title="Verify your email"
                description="We sent a link to the address you registered with. Open it to continue."
                notice={
                    status === 'verification-link-sent' && (
                        <StatusMessage>A new verification link was sent to your email address.</StatusMessage>
                    )
                }
            >
                <Form {...EmailVerificationNotificationController.store.form()} className="space-y-6">
                    {({ processing }) => (
                        <>
                            <Button disabled={processing} variant="secondary" className="w-full">
                                <Busy busy={processing} idle="Resend verification email" working="Sending..." />
                            </Button>
                            <TextLink href={logout()} className="block text-sm">
                                Log out
                            </TextLink>
                        </>
                    )}
                </Form>
            </AuthShell>
        </MainLayout>
    );
}
