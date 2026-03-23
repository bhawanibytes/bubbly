import { useEffect, useEffectEvent, useState } from "react";
import { useDispatch } from "react-redux";
import type { SocketEvent } from "@shared/types/socket.type";
import { API } from "@/lib/api";
import { addNewChat, receiveMessage } from "@features/chats/chatSlice";

const MAX_RETRY_DELAY = 30_000;

/**
 * Keeps a live connection to the server while the dashboard is open.
 * onConnect runs on every connection, to load what was missed while offline.
 */
export function useChatSocket(onConnect: () => void) {
    const dispatch = useDispatch();
    const [isOffline, setIsOffline] = useState(false);

    const handleOpen = useEffectEvent(() => {
        setIsOffline(false);
        onConnect();
    });

    // also loads the chats, which sends a signed-out user to the login page
    const handleSignedOut = useEffectEvent(onConnect);

    const handleEvent = useEffectEvent((event: SocketEvent) => {
        if (event.type === "message:new") dispatch(receiveMessage(event));
        if (event.type === "chat:new") {
            dispatch(addNewChat({ newchat: event.chat }));
        }
    });

    useEffect(() => {
        const url = new URL("/ws", process.env.NEXT_PUBLIC_BACKEND_URL);
        url.protocol = url.protocol.replace("http", "ws");

        let socket: WebSocket | undefined;
        let timer: ReturnType<typeof setTimeout>;
        let attempts = 0;
        let stopped = false;

        const retry = () => {
            if (stopped) return;
            // wait 1s, 2s, 4s... so a restarting server isn't flooded
            const delay = Math.min(1000 * 2 ** attempts, MAX_RETRY_DELAY);
            attempts += 1;
            if (attempts > 1) setIsOffline(true);
            timer = setTimeout(connect, delay);
        };

        const connect = async () => {
            try {
                const answer = await fetch(`${API}/socket-ticket`);
                if (stopped) return;
                if (answer.status === 401) return handleSignedOut();
                url.searchParams.set(
                    "ticket",
                    (await answer.json()).data.ticket
                );
            } catch {
                return retry();
            }
            if (stopped) return;
            socket = new WebSocket(url);
            socket.onopen = () => {
                attempts = 0;
                handleOpen();
            };
            socket.onmessage = ({ data }) => handleEvent(JSON.parse(data));
            socket.onclose = retry;
        };
        connect();

        return () => {
            stopped = true;
            clearTimeout(timer);
            socket?.close();
        };
    }, []);

    return { isOffline };
}
