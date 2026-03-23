import { ArrowUp } from "lucide-react";

export const SendButton = ({ disabled }: { disabled: boolean }) => (
    <button
        type="submit"
        aria-label="Send message"
        disabled={disabled}
        className="bg-text text-panel flex size-10.5 shrink-0 items-center justify-center rounded-xl transition-opacity disabled:opacity-30"
    >
        <ArrowUp className="size-5" />
    </button>
);
