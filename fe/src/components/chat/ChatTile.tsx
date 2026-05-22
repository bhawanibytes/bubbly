import { memo } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useOpenChat } from "@features/chats/useOpenChat";
import { Avatar } from "@components/ui/Avatar";
import type { OpenPerson } from "@/lib/people";
import { shortLabel } from "@/lib/time";

export interface ChatTileProps {
    chatId?: string; // missing until the first message creates the chat
    person?: OpenPerson; // to open someone without a chat
    personId?: string; // the other person in a chat, missing for groups
    name: string;
    detail: string;
    date?: Date;
    onOpen?: () => void;
}

function ChatTile({
    chatId = "",
    person,
    personId,
    name,
    detail,
    date,
    onOpen,
}: ChatTileProps) {
    const openChat = useOpenChat();
    const { activePerson, ActiveMenu } = useSelector(
        (state: RootState) => state.dashboard
    );
    const selectedChatId = useSelector(
        (state: RootState) => state.chat.selectedChatId
    );
    const isActive =
        ActiveMenu === "chat" &&
        (selectedChatId
            ? selectedChatId === chatId
            : person
              ? activePerson?.key === person.key
              : !!personId && activePerson?.id === personId);

    return (
        <button
            type="button"
            aria-current={isActive || undefined}
            onClick={() => {
                openChat({ chatId, person });
                onOpen?.();
            }}
            className="hover:bg-field aria-current:bg-selected flex w-full shrink-0 items-center gap-3 rounded-xl p-2.5 text-left transition-colors [contain-intrinsic-size:auto_64px] [content-visibility:auto]"
        >
            <Avatar id={person?.key ?? personId ?? chatId} name={name} />
            <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-3">
                    <span className="truncate font-semibold">{name}</span>
                    {date && (
                        <time className="text-soft ml-auto shrink-0 text-[13px]">
                            {shortLabel(date)}
                        </time>
                    )}
                </span>
                {detail !== name && (
                    <span className="text-soft block truncate text-sm">
                        {detail}
                    </span>
                )}
            </span>
        </button>
    );
}

// people can have thousands of contacts: redraw only the tiles that change
export default memo(ChatTile);
