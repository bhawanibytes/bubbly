"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import type { ForgetPinBody } from "@shared/types/body/auth.type";
import {
    useRequestPinCodeMutation,
    useSetPinMutation,
    useVerifyPinCodeMutation,
} from "@features/auth/authApi";
import Button from "@components/ui/Button";
import {
    CodeField,
    EmailField,
    FormError,
    PinField,
} from "@components/ui/fields";
import { WakeupBackend } from "@components/ui/WakeupBackend";
import { AuthScreen, AuthSwitch } from "./AuthScreen";
import { errorText } from "./errors";

const FORM = "flex flex-col gap-5";

const EmailStep = ({ onDone }: { onDone: (email: string) => void }) => {
    const [requestCode, { isLoading, error }] = useRequestPinCodeMutation();
    const { register, handleSubmit } = useForm<ForgetPinBody>();

    const onSubmit: SubmitHandler<ForgetPinBody> = async ({ email }) => {
        const result = await requestCode({ email });
        if (result.data) onDone(email);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className={FORM}>
            <WakeupBackend />
            <EmailField {...register("email")} />
            <FormError>
                {error &&
                    errorText(error, {
                        401: "No account uses this address. Check it, or create an account.",
                    })}
            </FormError>
            <Button type="submit" disabled={isLoading}>
                {isLoading ? "Sending your code..." : "Send me a code"}
            </Button>
            <AuthSwitch>
                Remembered it? <Link href="/login">Log in</Link>
            </AuthSwitch>
        </form>
    );
};

interface CodeStepProps {
    email: string;
    onDone: (token: string) => void;
    onBack: () => void;
}

const CodeStep = ({ email, onDone, onBack }: CodeStepProps) => {
    const [verifyCode, { isLoading, error }] = useVerifyPinCodeMutation();
    const { register, handleSubmit, resetField, setFocus } = useForm<{
        userOtp: string;
    }>();

    const onSubmit: SubmitHandler<{ userOtp: string }> = async (data) => {
        const result = await verifyCode({ email, ...data });
        if (result.data) return onDone(result.data.data.token);
        // ready for another try
        resetField("userOtp");
        setFocus("userOtp");
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className={FORM}>
            <p className="leading-relaxed">
                We sent a 6-digit code to{" "}
                <strong className="wrap-anywhere">{email}</strong>. It works for
                10 minutes. If it’s missing, look in your spam folder.
            </p>
            <CodeField
                label="Code"
                length={6}
                autoComplete="one-time-code"
                autoFocus
                {...register("userOtp")}
            />
            <FormError>
                {error &&
                    errorText(error, {
                        403: "That code is wrong or has expired. Try again, or go back for a new one.",
                    })}
            </FormError>
            <Button type="submit" disabled={isLoading}>
                {isLoading ? "Checking..." : "Continue"}
            </Button>
            <Button type="button" variant="quiet" onClick={onBack}>
                Go back
            </Button>
        </form>
    );
};

const PinStep = ({ email, token }: { email: string; token: string }) => {
    const router = useRouter();
    const [setPin, { isLoading, isSuccess, error }] = useSetPinMutation();
    const { register, handleSubmit } = useForm<{ userPin: string }>();
    const isBusy = isLoading || isSuccess;

    // a new PIN also logs in
    const onSubmit: SubmitHandler<{ userPin: string }> = async (data) => {
        const result = await setPin({ email, token, ...data });
        if (result.data) router.push("/dashboard");
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className={FORM}>
            <PinField
                label="New 4-digit PIN"
                autoComplete="new-password"
                autoFocus
                {...register("userPin")}
            />
            <FormError>
                {error &&
                    errorText(error, {
                        401: "That took more than 10 minutes. Reload this page to start again.",
                    })}
            </FormError>
            <Button type="submit" disabled={isBusy}>
                {isBusy ? "Saving..." : "Save and log in"}
            </Button>
        </form>
    );
};

export default function ForgotPin() {
    const [email, setEmail] = useState("");
    const [token, setToken] = useState("");

    if (token) {
        return (
            <AuthScreen title="Choose a new PIN">
                <PinStep email={email} token={token} />
            </AuthScreen>
        );
    }
    if (email) {
        return (
            <AuthScreen title="Enter your code">
                <CodeStep
                    email={email}
                    onDone={setToken}
                    onBack={() => setEmail("")}
                />
            </AuthScreen>
        );
    }
    return (
        <AuthScreen
            title="Forgot your PIN?"
            subtitle="We’ll email you a code, then you choose a new one."
        >
            <EmailStep onDone={setEmail} />
        </AuthScreen>
    );
}
