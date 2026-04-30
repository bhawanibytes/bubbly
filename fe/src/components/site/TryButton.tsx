"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { API } from "@/lib/api";
import { errorText } from "@components/auth/errors";
import Button from "@components/ui/Button";
import { FormError } from "@components/ui/fields";

const SLOW_AFTER = 2500;
const RETRY_DELAY = 3000;
const GIVE_UP_AFTER = 150_000;

const wait = (time: number) =>
    new Promise((resolve) => setTimeout(resolve, time));

/** Asks for a trial. A sleeping backend can answer 502 to 504 until it is awake. */
async function startTrial(signal: AbortSignal) {
    const giveUpAt = Date.now() + GIVE_UP_AFTER;
    for (;;) {
        const answer = await fetch(`${API}/trial`, {
            method: "POST",
            signal,
        }).catch(() => null);
        if (answer?.ok || signal.aborted) return null;
        const isWaking = !answer || answer.status >= 502;
        if (!isWaking || Date.now() > giveUpAt) {
            return {
                status: answer?.status ?? "FETCH_ERROR",
                data: await answer?.json().catch(() => undefined),
            };
        }
        await wait(RETRY_DELAY);
    }
}

/**
 * Opens the app with sample people. Put it in a flex container: what it has to say
 * goes to the end, below the buttons beside it.
 */
export const TryButton = ({ variant }: { variant?: "primary" | "quiet" }) => {
    const router = useRouter();
    const [status, setStatus] = useState<"idle" | "busy" | "waking">("idle");
    const [error, setError] = useState("");
    const request = useRef<AbortController>(null);

    // someone who left this page doesn't want to be taken to the app any more
    useEffect(() => () => request.current?.abort(), []);

    const start = async () => {
        const { signal } = (request.current = new AbortController());
        setError("");
        setStatus("busy");
        const slow = setTimeout(() => setStatus("waking"), SLOW_AFTER);
        const failure = await startTrial(signal);
        clearTimeout(slow);
        if (signal.aborted) return;
        if (!failure) return router.push("/dashboard");
        setStatus("idle");
        setError(errorText(failure, {}));
    };

    return (
        <>
            <Button
                type="button"
                variant={variant}
                disabled={status !== "idle"}
                onClick={start}
            >
                {status === "idle" ? "Try it without an account" : "Opening..."}
            </Button>
            {status === "waking" && (
                <p
                    role="status"
                    className="text-soft order-last w-full text-[15px]"
                >
                    The server is waking up. This can take two minutes.
                </p>
            )}
            {error && (
                <div className="order-last w-full">
                    <FormError>{error}</FormError>
                </div>
            )}
        </>
    );
};
