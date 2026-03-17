import type { Metadata } from "next";
import SignupScreen from "@components/auth/SignupScreen";

export const metadata: Metadata = { title: "Create your account" };

export default function Signup() {
    return <SignupScreen />;
}
