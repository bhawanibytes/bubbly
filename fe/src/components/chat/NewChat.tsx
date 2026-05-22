import { useOpenChat } from "@features/chats/useOpenChat";
import type { OpenPerson } from "@/lib/people";
import { BackButton } from "./BackButton";
import ChatWindow from "./ChatWindow";
import { EmptyPane } from "./EmptyPane";
import { InviteLink } from "./InviteLink";

/** Someone you haven't talked to yet. */
export const NewChat = ({ person }: { person: OpenPerson }) => {
    const openChat = useOpenChat();

    if (!person.id) {
        return (
            <>
                <div className="p-3 md:hidden">
                    <BackButton onClick={() => openChat({})} />
                </div>
                <EmptyPane
                    title={`${person.name} isn’t here yet`}
                    action={<InviteLink address={person.address} />}
                >
                    Send an invite yourself. You can chat as soon as they sign
                    up.
                </EmptyPane>
            </>
        );
    }

    return (
        <ChatWindow
            chatId=""
            personId={person.id}
            messages={[]}
            name={person.name}
            detail={person.detail}
        />
    );
};
