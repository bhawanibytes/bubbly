import type { Metadata } from "next";
import ChatPreview from "@components/home/ChatPreview";
import { Features } from "@components/home/Features";
import { Questions } from "@components/home/Questions";
import { TryButton } from "@components/site/TryButton";
import { ButtonLink } from "@components/ui/Button";

export const metadata: Metadata = {
    title: { absolute: "Bubbly: one-to-one chat, without the clutter" },
};

export default function Home() {
    return (
        <>
            <div className="mx-auto max-w-160 pt-10 pb-8 md:pt-13 md:pb-9 md:text-center">
                <h1 className="text-[2.375rem] leading-[1.1] font-semibold tracking-tight text-balance md:text-[2.875rem]">
                    Chat, without the clutter
                </h1>
                <p className="text-soft mt-3.5 text-lg text-pretty">
                    One-to-one messages with the people in your contacts,
                    delivered live.
                </p>
                <div className="mt-6 flex flex-wrap gap-3 md:justify-center">
                    <TryButton />
                    <ButtonLink href="/signup" variant="quiet">
                        Create an account
                    </ButtonLink>
                </div>
            </div>
            <ChatPreview />
            <Features />
            <section className="mx-auto grid max-w-220 gap-4 py-14 md:grid-cols-[1fr_2fr] md:gap-5 md:py-18">
                <h2 className="text-2xl font-semibold tracking-tight md:pt-2.5">
                    Good to know
                </h2>
                <Questions />
            </section>
        </>
    );
}
