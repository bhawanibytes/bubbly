import { ArrowLeft } from "lucide-react";
import { IconButton } from "@components/ui/IconButton";

// phones show the list or the chat, not both
export const BackButton = ({ onClick }: { onClick: () => void }) => (
    <IconButton
        aria-label="Back to chats"
        className="md:hidden"
        onClick={onClick}
    >
        <ArrowLeft />
    </IconButton>
);
