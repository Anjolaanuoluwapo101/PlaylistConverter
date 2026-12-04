import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import AuthShell from '@/components/user/AuthShell';
import { OTP_MAX_LENGTH } from '@/hooks/use-two-factor-auth';
import MainLayout from '@/layouts/MainLayout';
import { store } from '@/routes/two-factor/login';
import { Form, Head } from '@inertiajs/react';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useMemo, useState } from 'react';

export default function TwoFactorChallenge() {
    const [showRecoveryInput, setShowRecoveryInput] = useState<boolean>(false);
    const [code, setCode] = useState<string>('');

    const content = useMemo(
        () =>
            showRecoveryInput
                ? {
                      title: 'Use a recovery code',
                      description: 'Enter one of your emergency recovery codes to confirm access to your account.',
                      toggleText: 'use an authentication code',
                  }
                : {
                      title: 'Enter your code',
                      description: 'Enter the code shown in your authenticator app.',
                      toggleText: 'use a recovery code',
                  },
        [showRecoveryInput],
    );

    const toggleRecoveryMode = (clearErrors: () => void): void => {
        setShowRecoveryInput(!showRecoveryInput);
        clearErrors();
        setCode('');
    };

    return (
        <MainLayout>
            <Head title="Two-factor authentication" />
            <AuthShell title={content.title} description={content.description}>
                <Form {...store.form()} className="space-y-6" resetOnError resetOnSuccess={!showRecoveryInput}>
                    {({ errors, processing, clearErrors }) => (
                        <>
                            {showRecoveryInput ? (
                                <div className="space-y-2">
                                    <Input name="recovery_code" type="text" placeholder="Recovery code" aria-label="Recovery code" autoFocus required />
                                    <InputError message={errors.recovery_code} />
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <InputOTP
                                        name="code"
                                        maxLength={OTP_MAX_LENGTH}
                                        value={code}
                                        onChange={(value) => setCode(value)}
                                        disabled={processing}
                                        pattern={REGEXP_ONLY_DIGITS}
                                    >
                                        <InputOTPGroup>
                                            {Array.from({ length: OTP_MAX_LENGTH }, (_, index) => (
                                                <InputOTPSlot key={index} index={index} />
                                            ))}
                                        </InputOTPGroup>
                                    </InputOTP>
                                    <InputError message={errors.code} />
                                </div>
                            )}

                            <Button type="submit" className="w-full" disabled={processing}>
                                Continue
                            </Button>

                            <p className="text-sm text-muted-foreground">
                                Or{' '}
                                <button
                                    type="button"
                                    className="cursor-pointer text-foreground underline underline-offset-4 hover:text-primary"
                                    onClick={() => toggleRecoveryMode(clearErrors)}
                                >
                                    {content.toggleText}
                                </button>
                                .
                            </p>
                        </>
                    )}
                </Form>
            </AuthShell>
        </MainLayout>
    );
}
