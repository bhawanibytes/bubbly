import type { Metadata } from "next";
import ForgotPin from "@components/auth/ForgotPin";

export const metadata: Metadata = { title: "Forgot your PIN" };

export default function ForgotPinPage() {
    return <ForgotPin />;
}
