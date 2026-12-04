import RegisteredUserController from '@/actions/App/Http/Controllers/Auth/RegisteredUserController';
import AlertComponent from '@/components/user/AlertComponent';
import AuthShell, { Busy, Field } from '@/components/user/AuthShell';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import MainLayout from '@/layouts/MainLayout';
import { login } from '@/routes';
import { Form, Head } from '@inertiajs/react';

export default function Register() {
    const onRender = window.location.href.includes('onrender');

    return (
        <MainLayout>
            <Head title="Create an account" />
            <AuthShell
                title="Create an account"
                description="Connect Spotify, YouTube and Deezer, then move playlists between them."
                notice={
                    onRender && (
                        <AlertComponent type="info" message="Render free tier does not support email verification." />
                    )
                }
                footer={
                    <>
                        Already registered?{' '}
                        <TextLink href={login()} tabIndex={6}>
                            Log in
                        </TextLink>
                    </>
                }
            >
                <Form {...RegisteredUserController.store.form()} resetOnSuccess={['password', 'password_confirmation']} disableWhileProcessing className="space-y-6">
                    {({ processing, errors }) => (
                        <>
                            <Field id="name" label="Name" error={errors.name}>
                                <Input id="name" type="text" name="name" required autoFocus tabIndex={1} autoComplete="name" placeholder="Full name" />
                            </Field>
                            <Field id="email" label="Email address" error={errors.email}>
                                <Input id="email" type="email" name="email" required tabIndex={2} autoComplete="email" placeholder="email@example.com" />
                            </Field>
                            <Field id="password" label="Password" error={errors.password}>
                                <Input id="password" type="password" name="password" required tabIndex={3} autoComplete="new-password" />
                            </Field>
                            <Field id="password_confirmation" label="Confirm password" error={errors.password_confirmation}>
                                <Input id="password_confirmation" type="password" name="password_confirmation" required tabIndex={4} autoComplete="new-password" />
                            </Field>

                            <Button type="submit" className="w-full" tabIndex={5} data-test="register-user-button">
                                <Busy busy={processing} idle="Create account" working="Creating account..." />
                            </Button>
                        </>
                    )}
                </Form>
            </AuthShell>
        </MainLayout>
    );
}
