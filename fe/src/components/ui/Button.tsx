import Link from "next/link";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

const VARIANTS = {
    primary: "bg-text text-panel hover:opacity-90",
    quiet: "bg-field text-text hover:bg-selected",
};

type Variant = { variant?: keyof typeof VARIANTS };

const classes = (variant: keyof typeof VARIANTS, className?: string) =>
    twMerge(
        "inline-flex h-11.5 shrink-0 items-center justify-center gap-2.5 rounded-xl px-5 font-semibold transition-[background-color,opacity] disabled:opacity-60",
        VARIANTS[variant],
        className
    );

export default function Button({
    variant = "primary",
    className,
    ...rest
}: ComponentProps<"button"> & Variant) {
    return <button {...rest} className={classes(variant, className)} />;
}

export function ButtonLink({
    variant = "primary",
    className,
    external,
    ...rest
}: ComponentProps<"a"> & Variant & { href: string; external?: boolean }) {
    // Link loads pages of this app, a plain link also works for the backend
    const Tag = external ? "a" : Link;
    return <Tag {...rest} className={classes(variant, className)} />;
}
