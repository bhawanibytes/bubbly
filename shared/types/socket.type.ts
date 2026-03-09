import type { fetchAllChatsAndMessages } from "./response/messages.type";

export type Chat = fetchAllChatsAndMessages["data"]["chatList"][number];
export type ChatMessage = Chat["allMessagesOfThisChat"][number];

// Everything the server can push to a signed-in user
export type SocketEvent =
  // tempId is the id the sender's screen gave the message before it was saved
  | { type: "message:new"; message: ChatMessage; tempId?: string }
  | { type: "chat:new"; chat: Chat };
