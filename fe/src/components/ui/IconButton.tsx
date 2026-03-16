import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

type IconButtonProps = ComponentProps<"button"> & { "aria-label": string };

export const IconButton = ({ className, ...rest }: IconButtonProps) => (
    <button
        type="button"
        {...rest}
        className={twMerge(
            "text-soft hover:bg-selected hover:text-text flex size-10.5 shrink-0 items-center justify-center rounded-xl transition-colors [&_svg]:size-5.5",
            className
        )}
    />
);
