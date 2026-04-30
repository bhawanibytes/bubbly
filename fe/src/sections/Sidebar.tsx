import { MessageCirclePlus, Search, Settings, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { setActiveMenu } from "@features/dashboard/dashboardSlice";
import { useIsTrial } from "@features/dashboard/useIsTrial";
import { useOpenChat } from "@features/chats/useOpenChat";
import ChatList from "@components/chat/ChatList";
import { IconButton } from "@components/ui/IconButton";
import { Logo } from "@components/ui/Logo";
import { formatNumber, toPhoneNumber } from "@/lib/people";

export const Sidebar = ({ className = "" }: { className?: string }) => {
    const dispatch = useDispatch();
    const openChat = useOpenChat();
    const [query, setQuery] = useState("");
    const userNumber = useSelector(
        (state: RootState) => state.dashboard.userNumber
    );
    const isSettings = useSelector(
        (state: RootState) => state.dashboard.ActiveMenu === "setting"
    );
    const isTrial = useIsTrial();
    // a trial can only reach its sample people
    const newNumber = isTrial ? null : toPhoneNumber(query);

    return (
        <aside
            className={`panel h-full w-full shrink-0 flex-col overflow-hidden p-3 md:w-84 ${className}`}
        >
            <div className="flex items-center justify-between pl-1.5">
                <Logo />
                <IconButton
                    aria-label="Settings"
                    aria-pressed={isSettings}
                    className="aria-pressed:bg-selected aria-pressed:text-text"
                    onClick={() =>
                        dispatch(setActiveMenu({ selectedMenu: "setting" }))
                    }
                >
                    <Settings />
                </IconButton>
            </div>
            <div className="bg-field focus-within:outline-text mt-2.5 flex h-10.5 shrink-0 items-center gap-2.5 rounded-xl pl-3.5 focus-within:outline-2">
                <Search className="text-soft size-4.5 shrink-0" />
                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    aria-label={
                        isTrial ? "Search" : "Search, or enter a phone number"
                    }
                    placeholder={
                        isTrial ? "Search" : "Search or enter a number"
                    }
                    className="placeholder:text-soft h-full min-w-0 flex-1 bg-transparent outline-none"
                />
                {query && (
                    <IconButton
                        aria-label="Clear search"
                        className="hover:bg-transparent"
                        onClick={() => setQuery("")}
                    >
                        <X />
                    </IconButton>
                )}
            </div>
            <nav
                aria-label="Chats"
                className="mt-2.5 flex flex-1 flex-col gap-0.5 overflow-y-auto"
            >
                <ChatList
                    query={query}
                    // a number you typed can be messaged, even without a contact
                    fallback={
                        newNumber && newNumber !== userNumber ? (
                            <button
                                type="button"
                                onClick={() => {
                                    openChat({ phoneNumber: newNumber });
                                    setQuery("");
                                }}
                                className="hover:bg-field flex items-center gap-3 rounded-xl p-2.5 text-left font-medium"
                            >
                                <span className="bg-field flex size-11 shrink-0 items-center justify-center rounded-full">
                                    <MessageCirclePlus />
                                </span>
                                Message {formatNumber(newNumber)}
                            </button>
                        ) : (
                            <p className="text-soft px-2.5 py-2 text-[15px]">
                                Nothing found.{" "}
                                {isTrial
                                    ? "With an account, you can message any number on Bubbly."
                                    : "Enter a full 10-digit number to message someone new."}
                            </p>
                        )
                    }
                />
            </nav>
            {isTrial && (
                <p className="text-soft px-2.5 pt-3 pb-1 text-sm">
                    This is a trial.{" "}
                    <Link
                        href="/signup"
                        className="text-text font-semibold underline underline-offset-4"
                    >
                        Create an account
                    </Link>
                </p>
            )}
        </aside>
    );
};
