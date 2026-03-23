import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { setSelectedChat } from "@features/chats/chatSlice";
import {
    setActiveContact,
    setActiveMenu,
} from "@features/dashboard/dashboardSlice";

/** Opens a chat, or a person you haven't talked to yet (no chatId). Without either, closes it. */
export function useOpenChat() {
    const dispatch = useDispatch();
    return useCallback(
        ({ chatId = "", phoneNumber = "" }) => {
            dispatch(setActiveMenu({ selectedMenu: "chat" }));
            dispatch(setSelectedChat({ chatId }));
            dispatch(setActiveContact({ phoneNumber }));
        },
        [dispatch]
    );
}
