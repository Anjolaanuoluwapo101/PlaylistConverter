import AuthShell, { Busy, Field } from '@/components/user/AuthShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MainLayout from '@/layouts/MainLayout';
import { store } from '@/routes/password/confirm';
import { Form, Head } from '@inertiajs/react';

export default function ConfirmPassword() {
    return (
        <MainLayout>
            <Head title="Confirm password" />
            <AuthShell title="Confirm your password" description="This area needs a fresh confirmation before you continue.">
                <Form {...store.form()} resetOnSuccess={['password']} className="space-y-6">
                    {({ processing, errors }) => (
                        <>
                            <Field id="password" label="Password" error={errors.password}>
                                <Input id="password" type="password" name="password" autoComplete="current-password" autoFocus />
                            </Field>
                            <Button className="w-full" disabled={processing} data-test="confirm-password-button">
                                <Busy busy={processing} idle="Confirm password" working="Confirming..." />
                            </Button>
                        </>
                    )}
                </Form>
            </AuthShell>
        </MainLayout>
    );
}
