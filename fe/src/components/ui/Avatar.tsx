import { initials, personStyle } from "@/lib/people";

interface AvatarProps {
    id: string; // phone number or chat id, decides the colour
    name: string;
}

export const Avatar = ({ id, name }: AvatarProps) => (
    <span
        aria-hidden
        style={personStyle(id)}
        className="avatar flex size-11 shrink-0 items-center justify-center rounded-full text-[15px] font-semibold"
    >
        {initials(name)}
    </span>
);
