import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useSendDmMutation } from "@features/chats/chatApi";
import {
    addMessageToState,
    markMessageFailed,
    markMessagePending,
    receiveMessage,
} from "@features/chats/chatSlice";

/** Sends to an existing chat. The message is on screen right away, the saved one replaces it. */
export function useSendMessage(chatId: string) {
    const dispatch = useDispatch();
    const [sendDm] = useSendDmMutation();
    const userNumber = useSelector(
        (state: RootState) => state.dashboard.userNumber
    );

    const deliver = async (content: string, tempId: string) => {
        try {
            const { data } = await sendDm({
                chatId,
                content,
                messageType: "text",
                replyTo: null,
                id: tempId,
            }).unwrap();
            dispatch(receiveMessage({ message: data, tempId }));
        } catch {
            dispatch(markMessageFailed({ chatId, tempId }));
        }
    };

    const send = (content: string) => {
        const tempId = `temp-${Date.now()}`;
        // the server sends dates as text, so the store holds text too
        const now = new Date().toISOString() as unknown as Date;
        dispatch(
            addMessageToState({
                messageObj: {
                    id: tempId,
                    chatId,
                    content,
                    messageType: "text",
                    replyTo: null,
                    senderId: "",
                    createdAt: now,
                    updatedAt: now,
                    senderOfThisMessage: { phoneNumber: userNumber },
                    isPending: true,
                },
            })
        );
        return deliver(content, tempId);
    };

    const resend = (tempId: string, content: string) => {
        dispatch(markMessagePending({ chatId, tempId }));
        return deliver(content, tempId);
    };

    return { send, resend };
}
