import NewPasswordController from '@/actions/App/Http/Controllers/Auth/NewPasswordController';
import AuthShell, { Busy, Field } from '@/components/user/AuthShell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MainLayout from '@/layouts/MainLayout';
import { Form, Head } from '@inertiajs/react';

interface ResetPasswordProps {
    token: string;
    email: string;
}

export default function ResetPassword({ token, email }: ResetPasswordProps) {
    return (
        <MainLayout>
            <Head title="Reset password" />
            <AuthShell title="Choose a new password" description="Enter it twice so we know it is right.">
                <Form
                    {...NewPasswordController.store.form()}
                    transform={(data) => ({ ...data, token, email })}
                    resetOnSuccess={['password', 'password_confirmation']}
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <Field id="email" label="Email" error={errors.email}>
                                <Input id="email" type="email" name="email" autoComplete="email" value={email} readOnly className="text-muted-foreground" />
                            </Field>
                            <Field id="password" label="New password" error={errors.password}>
                                <Input id="password" type="password" name="password" autoComplete="new-password" autoFocus />
                            </Field>
                            <Field id="password_confirmation" label="Confirm new password" error={errors.password_confirmation}>
                                <Input id="password_confirmation" type="password" name="password_confirmation" autoComplete="new-password" />
                            </Field>
                            <Button type="submit" className="w-full" disabled={processing} data-test="reset-password-button">
                                <Busy busy={processing} idle="Reset password" working="Resetting password..." />
                            </Button>
                        </>
                    )}
                </Form>
            </AuthShell>
        </MainLayout>
    );
}
