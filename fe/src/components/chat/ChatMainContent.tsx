import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useIsTrial } from "@features/dashboard/useIsTrial";
import { nameOf, personIn } from "@/lib/people";
import ChatWindow from "./ChatWindow";
import { EmptyPane } from "./EmptyPane";
import { ImportContacts } from "./ImportContacts";
import { NewChat } from "./NewChat";

export const ChatMainContent = () => {
    const { contacts, names, activePerson } = useSelector(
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
            : activePerson && personIn(chat)?.id === activePerson.id
    );

    if (chat) {
        const person = personIn(chat);
        const members = chat.membersOfThisChat.map(
            (member) => member.userToWhichThisMembershipBelongTo
        );
        return (
            <ChatWindow
                key={chat.id}
                chatId={chat.id}
                personId={person?.id ?? ""}
                members={chat.isGroup ? members : undefined}
                messages={chat.allMessagesOfThisChat}
                name={chat.groupName ?? (person ? nameOf(person, names) : "")}
                detail={person ? person.email : `${members.length + 1} people`}
            />
        );
    }

    if (activePerson) {
        return <NewChat key={activePerson.key} person={activePerson} />;
    }

    if (isTrial) {
        return (
            <EmptyPane title="Write to someone">
                Everyone here is a sample person and replies automatically. This
                trial is only yours, and it’s deleted after a day.
            </EmptyPane>
        );
    }

    if (chatList.length || contacts.length) {
        return (
            <EmptyPane title="Who’s on your mind?">
                Pick a chat, or enter an email address or a phone number in the
                search box to start a new one.
            </EmptyPane>
        );
    }

    return (
        <EmptyPane
            title="Let’s find your people"
            action={<ImportContacts isCentred />}
        >
            Import your contacts to see who is already here. Or enter an email
            address or a phone number in the search box.
        </EmptyPane>
    );
};
