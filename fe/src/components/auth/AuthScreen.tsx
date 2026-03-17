import type { ReactNode } from "react";
import { SampleMessages } from "@components/chat/SampleMessages";
import { Logo } from "@components/ui/Logo";

interface AuthScreenProps {
    title: string;
    subtitle?: string;
    children: ReactNode;
}

export const AuthScreen = ({ title, subtitle, children }: AuthScreenProps) => (
    <div className="grid min-h-dvh gap-2.5 p-2.5 md:grid-cols-2">
        <main className="panel flex flex-col px-5 py-4 md:px-6">
            <Logo />
            <div className="m-auto w-full max-w-90 py-10">
                <h1 className="text-3xl font-semibold tracking-tight">
                    {title}
                </h1>
                {subtitle && <p className="text-soft mt-2">{subtitle}</p>}
                <div className="mt-6">{children}</div>
            </div>
        </main>
        <div
            aria-hidden
            className="panel hidden items-center justify-center p-6 md:flex"
        >
            <div className="w-full max-w-110">
                <SampleMessages />
            </div>
        </div>
    </div>
);

export const AuthSwitch = ({ children }: { children: ReactNode }) => (
    <p className="text-soft [&_a]:text-text text-center text-[15px] [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4">
        {children}
    </p>
);
