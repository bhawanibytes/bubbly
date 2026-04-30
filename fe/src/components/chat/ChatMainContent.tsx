import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useIsTrial } from "@features/dashboard/useIsTrial";
import { nameOf, phoneNumberOf } from "@/lib/people";
import ChatWindow from "./ChatWindow";
import { ContactMainContent } from "./ContactMainContent";
import { EmptyPane } from "./EmptyPane";
import { ImportContacts } from "./ImportContacts";

export const ChatMainContent = () => {
    const { contacts, activeContact } = useSelector(
        (state: RootState) => state.dashboard
    );
    const { chatList, selectedChatId } = useSelector(
        (state: RootState) => state.chat
    );

    const isTrial = useIsTrial();

    // without a selected chat, use the DM with the open contact: they may have just written first
    const chat = chatList.find((chat) =>
        selectedChatId
            ? chat.id === selectedChatId
            : activeContact !== "" && phoneNumberOf(chat) === activeContact
    );

    if (chat) {
        const phoneNumber = phoneNumberOf(chat);
        return (
            <ChatWindow
                key={chat.id}
                chatId={chat.id}
                phoneNumber={phoneNumber}
                messages={chat.allMessagesOfThisChat}
                name={chat.groupName ?? nameOf(phoneNumber, contacts)}
                detail={
                    chat.isGroup
                        ? `${chat.membersOfThisChat.length + 1} people`
                        : phoneNumber
                }
            />
        );
    }

    if (activeContact) return <ContactMainContent key={activeContact} />;

    if (isTrial) {
        return (
            <EmptyPane title="Write to someone">
                Everyone here is a sample person and replies automatically. This
                trial is only yours, and it’s deleted after a day.
            </EmptyPane>
        );
    }

    if (chatList.length || Object.keys(contacts ?? {}).length) {
        return (
            <EmptyPane title="Who’s on your mind?">
                Pick a chat, or enter a phone number in the search box to start
                a new one.
            </EmptyPane>
        );
    }

    return (
        <EmptyPane title="Let’s find your people" action={<ImportContacts />}>
            Import your Google contacts to see who is already here. Or enter a
            phone number in the search box.
        </EmptyPane>
    );
};
