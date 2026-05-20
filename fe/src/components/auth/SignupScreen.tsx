"use client";

import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { AuthScreen } from "./AuthScreen";
import OtpForm from "./OtpForm";
import SignupForm from "./SignupForm";

export default function SignupScreen() {
    const otpStatus = useSelector((state: RootState) => state.auth.otpStatus);

    return otpStatus ? (
        <AuthScreen title="Enter your code">
            <OtpForm />
        </AuthScreen>
    ) : (
        <AuthScreen
            title="Create your account"
            subtitle="With Google, or with your email address."
        >
            <SignupForm />
        </AuthScreen>
    );
}
