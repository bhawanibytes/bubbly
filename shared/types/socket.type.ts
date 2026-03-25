import type { fetchAllChatsAndMessages } from "./response/messages.type";

export type Chat = fetchAllChatsAndMessages["data"]["chatList"][number];
export type ChatMessage = Chat["allMessagesOfThisChat"][number];

// Everything the server can push to a signed-in user
export type SocketEvent =
  | { type: "message:new"; message: ChatMessage }
  | { type: "chat:new"; chat: Chat };
