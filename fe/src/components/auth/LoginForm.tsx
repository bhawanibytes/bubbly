"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { LoginBody } from "@shared/types/body/auth.type";
import { useLoginUserMutation } from "@features/auth/authApi";
import { API } from "@/lib/api";
import Button, { ButtonLink } from "@components/ui/Button";
import { PinField, FormError, PhoneField } from "@components/ui/fields";
import { WakeupBackend } from "@components/ui/WakeupBackend";
import { AuthSwitch } from "./AuthScreen";
import { errorText } from "./errors";
import { GoogleLogo } from "./GoogleLogo";

// why Google sent the user back to this page
const GOOGLE_ERRORS: Record<string, string> = {
    "not-linked":
        "That Google account isn’t linked to Bubbly yet. Log in with your phone number, then import your contacts in settings.",
    failed: "Google sign-in didn’t work. Try again.",
};

const readGoogleError = () => {
    const reason = new URLSearchParams(window.location.search).get("google");
    return (reason && GOOGLE_ERRORS[reason]) || "";
};

const LoginForm = () => {
    const router = useRouter();
    const [loginUser, { isLoading, isSuccess, error }] = useLoginUserMutation();
    const { register, handleSubmit, resetField, setFocus } =
        useForm<LoginBody>();
    const googleError = useSyncExternalStore(
        () => () => {},
        readGoogleError,
        () => ""
    );
    const isBusy = isLoading || isSuccess;

    const onSubmit: SubmitHandler<LoginBody> = async ({ number, pin }) => {
        const result = await loginUser({ number: `+91${number}`, pin });
        if (result.data) return router.push("/dashboard");
        // ready for another try
        resetField("pin");
        setFocus("pin");
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <WakeupBackend />
            <PhoneField {...register("number")} />
            <PinField
                label="4-digit PIN"
                autoComplete="current-password"
                {...register("pin")}
            />
            <Link
                href="/forgot-pin"
                className="text-soft hover:text-text -mt-2 self-start text-[15px] underline underline-offset-4"
            >
                Forgot your PIN?
            </Link>
            <FormError>
                {error
                    ? errorText(error, {
                          401: "That number and PIN don’t match.",
                      })
                    : googleError}
            </FormError>
            <Button type="submit" disabled={isBusy}>
                {isBusy ? "Logging in..." : "Log in"}
            </Button>
            <ButtonLink href={`${API}/google/login`} external variant="quiet">
                <GoogleLogo />
                Continue with Google
            </ButtonLink>
            <AuthSwitch>
                New here? <Link href="/signup">Create your account</Link>
            </AuthSwitch>
        </form>
    );
};

export default LoginForm;
