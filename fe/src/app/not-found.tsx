import type { Metadata } from "next";
import { Bubble } from "@components/chat/Bubble";
import { SiteFrame } from "@components/site/SiteFrame";
import { ButtonLink } from "@components/ui/Button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
    return (
        <SiteFrame>
            <div className="mx-auto max-w-110 py-16 md:py-24">
                <div aria-hidden className="flex flex-col">
                    <Bubble>Is this the right page?</Bubble>
                    <Bubble isMine className="mt-3">
                        No, there is nothing here
                    </Bubble>
                </div>
                <h1 className="mt-10 text-3xl font-semibold tracking-tight">
                    Page not found
                </h1>
                <p className="text-soft mt-2 text-pretty">
                    The link may be old, or the address has a typo.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                    <ButtonLink href="/">Go to the home page</ButtonLink>
                    <ButtonLink href="/dashboard" variant="quiet">
                        Open your chats
                    </ButtonLink>
                </div>
            </div>
        </SiteFrame>
    );
}
