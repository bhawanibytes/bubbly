import Link from "next/link";
import type { ReactNode } from "react";
import { ButtonLink } from "@components/ui/Button";
import { Logo } from "@components/ui/Logo";

const SOCIALS = [
    ["GitHub", process.env.NEXT_PUBLIC_GITHUB_URL],
    ["X", process.env.NEXT_PUBLIC_X_URL],
    ["Instagram", process.env.NEXT_PUBLIC_INSTA_URL],
    ["Facebook", process.env.NEXT_PUBLIC_FACEBOOK_URL],
].filter((link): link is [string, string] => Boolean(link[1]));

const LINK = "hover:text-text underline-offset-4 hover:underline";

/** Header and footer around the pages people see before logging in. */
export const SiteFrame = ({ children }: { children: ReactNode }) => (
    <div className="p-2.5">
        <div className="panel flex min-h-[calc(100dvh-1.25rem)] flex-col px-4 pt-3.5 pb-6 md:px-6">
            <header className="flex items-center justify-between">
                <Logo />
                <nav aria-label="Main" className="flex items-center gap-5">
                    <Link
                        href="/about"
                        className={`text-soft font-medium ${LINK}`}
                    >
                        How it works
                    </Link>
                    <ButtonLink href="/login" variant="quiet">
                        Log in
                    </ButtonLink>
                </nav>
            </header>
            <main className="flex-1">{children}</main>
            <footer className="border-line text-soft mx-auto flex w-full max-w-220 flex-wrap gap-x-5 gap-y-2 border-t pt-5 text-[15px]">
                <p className="w-full md:mr-auto md:w-auto">
                    Made by{" "}
                    <a
                        href="https://github.com/bhawanibytes"
                        className="text-text font-medium underline underline-offset-4"
                    >
                        Bhawani Singh
                    </a>
                </p>
                <Link href="/about" className={LINK}>
                    How it works
                </Link>
                <Link href="/privacy" className={LINK}>
                    Privacy
                </Link>
                {SOCIALS.map(([name, url]) => (
                    <a key={name} href={url} className={LINK}>
                        {name}
                    </a>
                ))}
            </footer>
        </div>
    </div>
);
