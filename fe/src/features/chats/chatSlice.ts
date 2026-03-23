import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { fetchAllChatsAndMessages } from "@shared/types/response/messages.type";
import type { Chat, ChatMessage } from "@shared/types/socket.type";

// a message on its way to the server
export type PendingMessage = ChatMessage & {
    isPending?: boolean;
    isFailed?: boolean;
    isNew?: boolean; // arrived while the app was open
};

export interface chatStateInterface {
    selectedChatId: string;
    drafts: Record<string, string>; // by chat id, or phone number before there is a chat
    chatList: fetchAllChatsAndMessages["data"]["chatList"];
}

const initialState: chatStateInterface = {
    chatList: [],
    selectedChatId: "",
    drafts: {},
};

const moveChatToTop = (state: chatStateInterface, chatId: string) => {
    const index = state.chatList.findIndex(({ id }) => id === chatId);
    if (index === -1) return undefined;
    const [chat] = state.chatList.splice(index, 1);
    state.chatList.unshift(chat);
    return state.chatList[0];
};

// the server only knows saved messages, so keep the ones that are still unsent
const withUnsent = (state: chatStateInterface, chat: Chat): Chat => {
    const old = state.chatList.find(({ id }) => id === chat.id);
    const unsent = old?.allMessagesOfThisChat.filter(
        ({ isPending, isFailed }: PendingMessage) => isPending || isFailed
    );
    if (!unsent?.length) return chat;
    return {
        ...chat,
        allMessagesOfThisChat: [...chat.allMessagesOfThisChat, ...unsent],
    };
};

const findMessage = (
    state: chatStateInterface,
    { chatId, tempId }: { chatId: string; tempId: string }
): PendingMessage | undefined =>
    state.chatList
        .find(({ id }) => id === chatId)
        ?.allMessagesOfThisChat.find(({ id }) => id === tempId);

export const chatSlice = createSlice({
    name: "chats",
    initialState,
    reducers: {
        // set whole chatList usally on Reloads
        setChatList: (
            state,
            action: PayloadAction<{
                chatList: chatStateInterface["chatList"];
            }>
        ) => {
            const { chatList } = action.payload;
            state.chatList = chatList.map((chat) => withUnsent(state, chat));
        },
        // put a chat at the top of chatList, replacing the old copy if there is one
        addNewChat: (
            state,
            action: PayloadAction<{
                newchat: chatStateInterface["chatList"][0];
            }>
        ) => {
            const { newchat } = action.payload;
            state.chatList = [
                withUnsent(state, newchat),
                ...state.chatList.filter(({ id }) => id !== newchat.id),
            ];
        },

        // select active chat's chatId as Selected Chat
        setSelectedChat: (
            state,
            action: PayloadAction<{
                chatId: chatStateInterface["chatList"][0]["id"];
            }>
        ) => {
            const { chatId } = action.payload;
            state.selectedChatId = chatId;
        },

        // set Draft Message to State
        setDraftMessage: (
            state,
            action: PayloadAction<{
                key: string;
                draftMessage: string;
            }>
        ) => {
            const { key, draftMessage } = action.payload;
            state.drafts[key] = draftMessage;
        },

        // show a message right away, before the server has saved it
        addMessageToState: (
            state,
            action: PayloadAction<{ messageObj: PendingMessage }>
        ) => {
            const { messageObj } = action.payload;
            moveChatToTop(state, messageObj.chatId)?.allMessagesOfThisChat.push(
                messageObj
            );
        },

        // Add a saved message, or replace the copy that is already on screen
        receiveMessage: (
            state,
            action: PayloadAction<{ message: ChatMessage; tempId?: string }>
        ) => {
            const { message, tempId } = action.payload;
            const chat = moveChatToTop(state, message.chatId);
            if (!chat) return;
            const messages = chat.allMessagesOfThisChat;
            const isCopy = ({ id }: ChatMessage) =>
                id === message.id || id === tempId;
            const index = messages.findIndex(isCopy);
            if (index === -1) {
                messages.push({ ...message, isNew: true } as PendingMessage);
                return;
            }
            messages[index] = message;
            // after a reload, the unsent copy can be there next to the saved one
            chat.allMessagesOfThisChat = messages.filter(
                (other, i) => i === index || !isCopy(other)
            );
        },

        // Try a failed message again
        markMessagePending: (
            state,
            action: PayloadAction<{ chatId: string; tempId: string }>
        ) => {
            const message = findMessage(state, action.payload);
            if (!message) return;
            message.isPending = true;
            message.isFailed = false;
        },

        // Mark a message that could not be sent
        markMessageFailed: (
            state,
            action: PayloadAction<{ chatId: string; tempId: string }>
        ) => {
            const message = findMessage(state, action.payload);
            if (!message) return;
            message.isPending = false;
            message.isFailed = true;
        },
    },
});

export const {
    setChatList,
    setSelectedChat,
    setDraftMessage,
    addMessageToState,
    receiveMessage,
    markMessagePending,
    markMessageFailed,
    addNewChat,
} = chatSlice.actions;

export default chatSlice.reducer;
