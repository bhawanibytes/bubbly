"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { setChatList } from "@features/chats/chatSlice";
import { useChatSocket } from "@features/chats/useChatSocket";
import { useInitialFetchQuery } from "@features/dashboard/dashboardApi";
import {
    setContacts,
    setUserNumber,
    showImportResult,
    updateContactIntegration,
    type ImportResult,
} from "@features/dashboard/dashboardSlice";
import { EmptyPane } from "@components/chat/EmptyPane";
import Button from "@components/ui/Button";
import { WakeupBackend } from "@components/ui/WakeupBackend";
import { MainContent } from "@sections/MainContent";
import { Sidebar } from "@sections/Sidebar";

export default function Dashboard() {
    const dispatch = useDispatch();
    const { data, error, refetch } = useInitialFetchQuery();
    const { isOffline } = useChatSocket(refetch);
    const isLoaded = useSelector(
        (state: RootState) => state.dashboard.userNumber !== ""
    );
    // phones show the list, or what was opened from it
    const isPaneOpen = useSelector(
        ({ chat, dashboard }: RootState) =>
            dashboard.ActiveMenu === "setting" ||
            chat.selectedChatId !== "" ||
            dashboard.activeContact !== ""
    );
    const isLoggedOut = !!error && "status" in error && error.status === 401;

    // Update the dashboard state when data is fetched
    useEffect(() => {
        if (!data) return;
        const { chatList, contactIntergration, contactRecords, userNumber } =
            data.data;
        dispatch(setChatList({ chatList }));
        dispatch(
            updateContactIntegration({
                contactIntegrationStatus: contactIntergration,
            })
        );
        dispatch(setContacts({ contactRecord: contactRecords.contactMap }));
        dispatch(setUserNumber({ userNumber }));
    }, [data, dispatch]);

    // back from importing contacts
    useEffect(() => {
        const result = new URLSearchParams(window.location.search).get(
            "google"
        );
        if (!result) return;
        dispatch(showImportResult(result as ImportResult));
        window.history.replaceState(null, "", "/dashboard");
    }, [dispatch]);

    useEffect(() => {
        // a full page load also empties the store, which remembers this answer and
        // would send people back to the login page right after logging in
        if (isLoggedOut) window.location.replace("/login");
    }, [isLoggedOut]);

    // keep the chats on screen when only a later refresh fails
    if (!isLoaded) {
        return (
            <div className="h-dvh p-2.5">
                {error && !isLoggedOut ? (
                    <div className="panel h-full">
                        <EmptyPane
                            title="Your chats didn’t load"
                            action={
                                <Button onClick={refetch}>Try again</Button>
                            }
                        >
                            Check your internet connection. If that’s fine, the
                            server may still be waking up.
                        </EmptyPane>
                    </div>
                ) : (
                    <div
                        role="status"
                        aria-label="Loading your chats"
                        className="panel flex h-full flex-col items-center justify-center gap-6 px-6"
                    >
                        <span className="flex gap-2">
                            {[0, 200, 400].map((delay) => (
                                <span
                                    key={delay}
                                    style={{ animationDelay: `${delay}ms` }}
                                    className="bg-soft size-2.5 animate-pulse rounded-full"
                                />
                            ))}
                        </span>
                        <WakeupBackend />
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="flex h-dvh flex-col gap-2.5 p-2.5">
            {isOffline && (
                <div
                    role="status"
                    className="bg-text text-panel shrink-0 rounded-xl py-1.5 text-center text-sm font-medium"
                >
                    Connection lost. Reconnecting...
                </div>
            )}
            <div className="flex min-h-0 flex-1 gap-2.5">
                <Sidebar className={isPaneOpen ? "hidden md:flex" : "flex"} />
                <MainContent
                    className={isPaneOpen ? "flex" : "hidden md:flex"}
                />
            </div>
        </div>
    );
}
