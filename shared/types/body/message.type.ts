export type MessageTableSelect = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  chatId: string;
  senderId: string;
  content: string;
  messageType: "text" | "image" | "video" | "voice" | "doc";
  replyTo: string | null;
};

export interface SendMessageBody {
  chatId: MessageTableSelect["chatId"];
  content: MessageTableSelect["content"];
  messageType: MessageTableSelect["messageType"];
  replyTo: MessageTableSelect["replyTo"];
  id: MessageTableSelect["id"]; // made by the browser, so sending again can't save it twice
}

