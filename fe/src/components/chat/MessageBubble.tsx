import type { PendingMessage } from "@features/chats/chatSlice";
import { timeLabel } from "@/lib/time";
import { Bubble, DayLabel, TimeLabel } from "./Bubble";

interface MessageBubbleProps {
    message: PendingMessage;
    isMine: boolean;
    isFirst: boolean; // of a group of messages by one person
    isLast: boolean;
    day?: string; // set on the first message of a day
    senderName?: string;
    onResend: () => void;
}

export default function MessageBubble({
    message,
    isMine,
    isFirst,
    isLast,
    day,
    senderName,
    onResend,
}: MessageBubbleProps) {
    const { content, createdAt, isPending, isFailed, isNew } = message;

    return (
        <li className={`flex flex-col ${isFirst ? "mt-3" : "mt-1"}`}>
            {day && <DayLabel>{day}</DayLabel>}
            {senderName && (
                <span className="text-soft px-1.5 pb-1 text-[13px] font-medium">
                    {senderName}
                </span>
            )}
            <Bubble
                isMine={isMine}
                className={`transition-opacity ${
                    isPending || isNew ? "animate-arrive" : ""
                } ${isPending || isFailed ? "opacity-60" : ""}`}
            >
                {content}
            </Bubble>
            {isFailed ? (
                <button
                    type="button"
                    onClick={onResend}
                    className="text-danger self-end px-1.5 pt-1 text-sm font-medium underline underline-offset-4"
                >
                    Not sent. Try again
                </button>
            ) : (
                isLast && (
                    <TimeLabel isMine={isMine}>
                        {isPending ? "Sending..." : timeLabel(createdAt)}
                    </TimeLabel>
                )
            )}
        </li>
    );
}
