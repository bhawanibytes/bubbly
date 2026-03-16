"use client";

import { useEffect, useState } from "react";

const RETRY_DELAY = 3000;
const SLOW_AFTER = 2500;

/**
 * The backend sleeps when nobody uses it. Any request wakes it up, so this sends
 * one on arrival, and says something only when the answer takes a while.
 */
export const WakeupBackend = () => {
    const [status, setStatus] = useState<"quiet" | "waking" | "ready">("quiet");

    useEffect(() => {
        let stopped = false;
        let retry: ReturnType<typeof setTimeout>;
        const slow = setTimeout(() => setStatus("waking"), SLOW_AFTER);

        const ping = async () => {
            try {
                await fetch(process.env.NEXT_PUBLIC_BACKEND_URL ?? "", {
                    mode: "no-cors",
                });
                clearTimeout(slow);
                if (stopped) return;
                setStatus((now) => (now === "waking" ? "ready" : now));
            } catch {
                if (!stopped) retry = setTimeout(ping, RETRY_DELAY);
            }
        };
        ping();

        return () => {
            stopped = true;
            clearTimeout(slow);
            clearTimeout(retry);
        };
    }, []);

    return (
        <p
            role="status"
            className="text-soft flex items-baseline gap-2.5 text-[15px] empty:hidden"
        >
            {status === "waking" && (
                <>
                    <span className="bg-soft size-2.5 shrink-0 animate-pulse rounded-full" />
                    The server is waking up. This can take two minutes, and you
                    can fill this in meanwhile.
                </>
            )}
            {status === "ready" && "The server is ready."}
        </p>
    );
};
