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

    const deliver = async (content: string, id: string) => {
        try {
            const { data } = await sendDm({
                chatId,
                content,
                messageType: "text",
                replyTo: null,
                id,
            }).unwrap();
            dispatch(receiveMessage({ message: data }));
        } catch {
            dispatch(markMessageFailed({ chatId, id }));
        }
    };

    const send = (content: string) => {
        const id = crypto.randomUUID();
        // the server sends dates as text, so the store holds text too
        const now = new Date().toISOString() as unknown as Date;
        dispatch(
            addMessageToState({
                messageObj: {
                    id,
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
        return deliver(content, id);
    };

    const resend = (id: string, content: string) => {
        dispatch(markMessagePending({ chatId, id }));
        return deliver(content, id);
    };

    return { send, resend };
}
