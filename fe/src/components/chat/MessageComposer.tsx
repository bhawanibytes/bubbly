import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useCreateDmChatMutation } from "@features/chats/chatApi";
import {
    addNewChat,
    setDraftMessage,
    setSelectedChat,
} from "@features/chats/chatSlice";
import { SendButton } from "./SendButton";

export interface MessageComposerProps {
    chatId: string; // empty until the first message creates the chat
    phoneNumber: string;
    name: string;
    onSend: (content: string) => void;
}

export default function MessageComposer({
    chatId,
    phoneNumber,
    name,
    onSend,
}: MessageComposerProps) {
    const dispatch = useDispatch();
    const [createDmChat, { isLoading: isCreating }] = useCreateDmChatMutation();
    const [hasFailed, setHasFailed] = useState(false);
    const key = chatId || phoneNumber;
    const draft = useSelector(
        (state: RootState) => state.chat.drafts[key] ?? ""
    );
    const setDraft = (draftMessage: string) =>
        dispatch(setDraftMessage({ key, draftMessage }));

    // the first message creates the chat, and the server returns all of it
    const startChat = async (content: string) => {
        setHasFailed(false);
        try {
            const { data: newchat } = await createDmChat({
                messageContent: content,
                //@ts-expect-error Todo: Message types should be dynamically managed
                messageType: "text" as const,
                replyTo: null,
                receiverNumber: phoneNumber,
            }).unwrap();
            dispatch(addNewChat({ newchat }));
            dispatch(setSelectedChat({ chatId: newchat.id }));
            setDraft("");
        } catch {
            setHasFailed(true);
        }
    };

    const submit = () => {
        const content = draft.trim();
        if (!content || isCreating) return;
        if (!chatId) return startChat(content);
        setDraft("");
        onSend(content);
    };

    return (
        <form
            className="mx-auto w-full max-w-185 shrink-0 px-3 pb-3 md:px-5 md:pb-4.5"
            onSubmit={(e) => {
                e.preventDefault();
                submit();
            }}
        >
            {hasFailed && (
                <p role="alert" className="text-danger pb-2 text-[15px]">
                    Your message wasn’t sent. Try again.
                </p>
            )}
            <div className="bg-field focus-within:outline-text flex items-end gap-2 rounded-2xl p-1.25 focus-within:outline-2">
                <textarea
                    rows={1}
                    name="messageInput"
                    aria-label={`Message ${name}`}
                    placeholder={`Message ${name}`}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                        // Enter also confirms a word in Hindi and other keyboards
                        if (e.nativeEvent.isComposing) return;
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            submit();
                        }
                    }}
                    className="placeholder:text-soft field-sizing-content max-h-40 min-h-10.5 min-w-0 flex-1 resize-none bg-transparent px-3 py-2.25 leading-normal outline-none"
                />
                <SendButton disabled={!draft.trim() || isCreating} />
            </div>
        </form>
    );
}
