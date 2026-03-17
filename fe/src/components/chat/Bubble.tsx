import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

interface PieceProps {
    children: ReactNode;
    isMine?: boolean;
    className?: string;
}

const side = (isMine?: boolean) => (isMine ? "self-end" : "self-start");

export const Bubble = ({ children, isMine, className }: PieceProps) => (
    <p
        className={twMerge(
            "max-w-[82%] rounded-[1.125rem] px-3.5 py-2 leading-normal wrap-anywhere whitespace-pre-wrap md:max-w-130",
            isMine ? "bg-mine" : "bg-theirs",
            side(isMine),
            className
        )}
    >
        {children}
    </p>
);

export const TimeLabel = ({ children, isMine }: PieceProps) => (
    <time className={`text-soft px-1.5 pt-1 text-[13px] ${side(isMine)}`}>
        {children}
    </time>
);

export const DayLabel = ({ children }: { children: ReactNode }) => (
    <time className="text-soft self-center py-3 text-[13px]">{children}</time>
);
