import { useCallback } from "react";
import { useDispatch } from "react-redux";
import type { OpenPerson } from "@/lib/people";
import { setSelectedChat } from "@features/chats/chatSlice";
import {
    setActiveMenu,
    setActivePerson,
} from "@features/dashboard/dashboardSlice";

/** Opens a chat, or a person you haven't talked to yet (no chatId). Without either, closes it. */
export function useOpenChat() {
    const dispatch = useDispatch();
    return useCallback(
        ({
            chatId = "",
            person = null,
        }: {
            chatId?: string;
            person?: OpenPerson | null;
        }) => {
            dispatch(setActiveMenu({ selectedMenu: "chat" }));
            dispatch(setSelectedChat({ chatId }));
            dispatch(setActivePerson(person));
        },
        [dispatch]
    );
}
