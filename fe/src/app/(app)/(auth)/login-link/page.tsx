import type { Metadata } from "next";
import { AuthScreen } from "@components/auth/AuthScreen";
import LoginLink from "@components/auth/LoginLink";

export const metadata: Metadata = {
    title: "Log in",
    robots: { index: false },
};

export default function LoginLinkPage() {
    return (
        <AuthScreen
            title="Welcome back"
            subtitle="One click, and you’re in your chats."
        >
            <LoginLink />
        </AuthScreen>
    );
}
