import type { Metadata } from "next";
import { AuthScreen } from "@components/auth/AuthScreen";
import LoginForm from "@components/auth/LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function Login() {
    return (
        <AuthScreen
            title="Log in"
            subtitle="Your chats are where you left them."
        >
            <LoginForm />
        </AuthScreen>
    );
}
