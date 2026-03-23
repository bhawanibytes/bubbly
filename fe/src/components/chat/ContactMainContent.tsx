import { useEffect } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useIsUserAvailableMutation } from "@features/chats/chatApi";
import { useOpenChat } from "@features/chats/useOpenChat";
import { ButtonLink } from "@components/ui/Button";
import { nameOf } from "@/lib/people";
import { BackButton } from "./BackButton";
import ChatWindow from "./ChatWindow";
import { EmptyPane } from "./EmptyPane";

// someone you haven't talked to yet
export const ContactMainContent = () => {
    const { activeContact, contacts } = useSelector(
        (state: RootState) => state.dashboard
    );
    const openChat = useOpenChat();
    const [isUserAvailable, { data }] = useIsUserAvailableMutation();
    const name = nameOf(activeContact, contacts);

    useEffect(() => {
        isUserAvailable({ userNumber: activeContact });
    }, [activeContact, isUserAvailable]);

    if (data?.data.available === false) {
        return (
            <>
                <div className="p-3 md:hidden">
                    <BackButton onClick={() => openChat({})} />
                </div>
                <EmptyPane
                    title={`${name} isn’t here yet`}
                    action={
                        <ButtonLink href={`sms:${activeContact}`}>
                            Invite by SMS
                        </ButtonLink>
                    }
                >
                    Send an invite from your own phone. You can chat as soon as
                    they sign up.
                </EmptyPane>
            </>
        );
    }

    return (
        <ChatWindow
            chatId=""
            phoneNumber={activeContact}
            messages={[]}
            name={name}
            detail={activeContact}
        />
    );
};
