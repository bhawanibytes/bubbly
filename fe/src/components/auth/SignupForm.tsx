import Link from "next/link";
import { SubmitHandler, useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { SignupBody } from "@shared/types/body/auth.type";
import { useRegisterMutation } from "@features/auth/authApi";
import { codeSent } from "@features/auth/authSlice";
import Button from "@components/ui/Button";
import {
    PinField,
    FormError,
    PhoneField,
    TextField,
} from "@components/ui/fields";
import { TryButton } from "@components/site/TryButton";
import { WakeupBackend } from "@components/ui/WakeupBackend";
import { AuthSwitch } from "./AuthScreen";
import { errorText } from "./errors";

const SignupForm = () => {
    const dispatch = useDispatch();
    const [registerUser, { isLoading, error }] = useRegisterMutation();
    const { register, handleSubmit } = useForm<SignupBody>();

    const onSubmit: SubmitHandler<SignupBody> = async (data) => {
        const body = { ...data, number: `+91${data.number}` };
        const result = await registerUser(body);
        if (!result.data) return;
        const { token } = result.data.data;
        dispatch(codeSent({ number: body.number, token }));
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <WakeupBackend />
            <TextField
                label="Your name"
                autoComplete="name"
                minLength={2}
                required
                {...register("fullname")}
            />
            <PhoneField {...register("number")} />
            <PinField
                label="Choose a 4-digit PIN"
                autoComplete="new-password"
                {...register("pin")}
            />
            <FormError>
                {error &&
                    errorText(error, {
                        409: "This number already has an account. Log in instead.",
                    })}
            </FormError>
            <Button type="submit" disabled={isLoading}>
                {isLoading ? "Sending your code..." : "Send me a code"}
            </Button>
            <div className="flex flex-col gap-2">
                <TryButton variant="quiet" />
            </div>
            <AuthSwitch>
                Have an account? <Link href="/login">Log in</Link>
            </AuthSwitch>
        </form>
    );
};

export default SignupForm;
