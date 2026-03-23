import type { ReactNode } from "react";

interface EmptyPaneProps {
    title: string;
    children?: ReactNode;
    action?: ReactNode;
}

export const EmptyPane = ({ title, children, action }: EmptyPaneProps) => (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-balance">
            {title}
        </h1>
        <p className="text-soft mt-2 mb-5 max-w-sm text-pretty">{children}</p>
        {action}
    </div>
);
