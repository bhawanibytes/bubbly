"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { useOpenLoginLinkMutation } from "@features/auth/authApi";
import Button from "@components/ui/Button";
import { FormError } from "@components/ui/fields";
import { WakeupBackend } from "@components/ui/WakeupBackend";
import { AuthSwitch } from "./AuthScreen";
import { errorText } from "./errors";

const EXPIRED = "This link has expired or was already used. Ask for a new one.";

/**
 * Logs in with the link from an email. It waits for a click, because some mail
 * programs open every link to check it, and the link works only once.
 */
export default function LoginLink() {
    const router = useRouter();
    const [openLink, { isLoading, isSuccess, error }] =
        useOpenLoginLinkMutation();
    const token = useSyncExternalStore(
        () => () => {},
        () => window.location.hash.slice(1),
        () => ""
    );
    const isBusy = isLoading || isSuccess;

    const logIn = async () => {
        const result = await openLink({ token });
        if (result.data) router.replace("/dashboard");
    };

    return (
        <div className="flex flex-col gap-5">
            <WakeupBackend />
            <FormError>{error && errorText(error, { 401: EXPIRED })}</FormError>
            <Button disabled={isBusy} onClick={logIn}>
                {isBusy ? "Logging in..." : "Log in"}
            </Button>
            <AuthSwitch>
                Need a new link? <Link href="/login">Go to the login page</Link>
            </AuthSwitch>
        </div>
    );
}
