"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { LoginBody } from "@shared/types/body/auth.type";
import {
    useLoginUserMutation,
    useRequestLoginLinkMutation,
} from "@features/auth/authApi";
import Button from "@components/ui/Button";
import { EmailField, FormError, PinField } from "@components/ui/fields";
import { WakeupBackend } from "@components/ui/WakeupBackend";
import { AuthSwitch } from "./AuthScreen";
import { errorText } from "./errors";
import { GoogleButton } from "./GoogleButton";

// Google sent the user back to this page
const readGoogleError = () =>
    new URLSearchParams(window.location.search).has("google")
        ? "Google sign-in didn’t work. Try again."
        : "";

const LoginForm = () => {
    const router = useRouter();
    const formRef = useRef<HTMLFormElement>(null);
    const [sentTo, setSentTo] = useState("");
    const [loginUser, login] = useLoginUserMutation();
    const [requestLink, link] = useRequestLoginLinkMutation();
    const { register, handleSubmit, getValues, resetField, setFocus } =
        useForm<LoginBody>();
    const googleError = useSyncExternalStore(
        () => () => {},
        readGoogleError,
        () => ""
    );
    const isLoggingIn = login.isLoading || login.isSuccess;
    const isBusy = isLoggingIn || link.isLoading;

    const onSubmit: SubmitHandler<LoginBody> = async (data) => {
        link.reset();
        const result = await loginUser(data);
        if (result.data) return router.push("/dashboard");
        // ready for another try
        resetField("pin");
        setFocus("pin");
    };

    // needs only the address, so the PIN may stay empty
    const sendLink = async () => {
        const input = formRef.current?.elements.namedItem("email");
        if (!(input as HTMLInputElement).reportValidity()) return;
        login.reset();
        const email = getValues("email");
        const result = await requestLink({ email });
        if (result.data) setSentTo(email);
    };

    if (sentTo) {
        return (
            <div className="flex flex-col gap-5">
                <p role="status" className="leading-relaxed">
                    We sent a link to{" "}
                    <strong className="wrap-anywhere">{sentTo}</strong>. It
                    works once, for 10 minutes. If it’s missing, look in your
                    spam folder.
                </p>
                <Button variant="quiet" onClick={() => setSentTo("")}>
                    Go back
                </Button>
            </div>
        );
    }

    const errorMessage = () => {
        if (login.error) {
            return errorText(login.error, {
                401: "That address and PIN don’t match. If you signed up with Google, use the button above.",
            });
        }
        if (link.error) {
            return errorText(link.error, {
                401: "No account uses this address. Check it, or create an account.",
            });
        }
        return googleError;
    };

    return (
        <form
            ref={formRef}
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5"
        >
            <WakeupBackend />
            <GoogleButton />
            <EmailField {...register("email")} />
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
            <FormError>{errorMessage()}</FormError>
            <div className="flex flex-col gap-2.5">
                <Button type="submit" disabled={isBusy}>
                    {isLoggingIn ? "Logging in..." : "Log in"}
                </Button>
                <Button
                    type="button"
                    variant="quiet"
                    disabled={isBusy}
                    onClick={sendLink}
                >
                    {link.isLoading ? "Sending..." : "Email me a login link"}
                </Button>
            </div>
            <AuthSwitch>
                New here? <Link href="/signup">Create your account</Link>
            </AuthSwitch>
        </form>
    );
};

export default LoginForm;
