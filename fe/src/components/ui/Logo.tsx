import Link from "next/link";

export const Logo = () => (
    <Link
        href="/"
        className="flex items-center gap-2 rounded-lg text-lg font-semibold tracking-tight"
    >
        <svg viewBox="0 0 32 32" aria-hidden className="size-5.5">
            <path
                fill="currentColor"
                d="M16 2a14 14 0 1 1-6.6 26.35L3.6 30a1.3 1.3 0 0 1-1.6-1.6l1.65-5.8A14 14 0 0 1 16 2Z"
            />
        </svg>
        Bubbly
    </Link>
);
