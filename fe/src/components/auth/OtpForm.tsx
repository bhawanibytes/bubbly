import { useRouter } from "next/navigation";
import { SubmitHandler, useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { VerifySignupBody } from "@shared/types/body/auth.type";
import { useVerifyUserMutation } from "@features/auth/authApi";
import { backToSignup } from "@features/auth/authSlice";
import Button from "@components/ui/Button";
import { CodeField, FormError } from "@components/ui/fields";
import { formatNumber } from "@/lib/people";
import { errorText } from "./errors";

export const OtpForm = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { number, token } = useSelector((state: RootState) => state.auth);
    const [verifyUser, { isLoading, isSuccess, error }] =
        useVerifyUserMutation();
    const { register, handleSubmit, resetField, setFocus } =
        useForm<VerifySignupBody>();
    const isBusy = isLoading || isSuccess;

    // a correct code also logs in
    const onSubmit: SubmitHandler<VerifySignupBody> = async ({ otp }) => {
        const result = await verifyUser({ number, otp, token });
        if (result.data) return router.push("/dashboard");
        // ready for another try
        resetField("otp");
        setFocus("otp");
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <p className="leading-relaxed">
                We sent a 6-digit code to{" "}
                <strong className="whitespace-nowrap">
                    {formatNumber(number)}
                </strong>
                . It works for 10 minutes.
            </p>
            <CodeField
                label="Code"
                length={6}
                autoComplete="one-time-code"
                autoFocus
                {...register("otp")}
            />
            <FormError>
                {error &&
                    errorText(error, {
                        401: "That code isn’t right. Check the message and try again.",
                        404: "That code has expired. Go back to get a new one.",
                    })}
            </FormError>
            <Button type="submit" disabled={isBusy}>
                {isBusy ? "Checking..." : "Start chatting"}
            </Button>
            <Button
                type="button"
                variant="quiet"
                onClick={() => dispatch(backToSignup())}
            >
                Go back
            </Button>
        </form>
    );
};

export default OtpForm;
