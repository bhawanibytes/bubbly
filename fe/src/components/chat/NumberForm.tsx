import { useState, type FormEvent } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { setMyNumber } from "@features/dashboard/dashboardSlice";
import { useSetNumberMutation } from "@features/dashboard/dashboardApi";
import { errorText } from "@components/auth/errors";
import Button from "@components/ui/Button";
import { FormError, TextField } from "@components/ui/fields";
import { formatAddress } from "@/lib/people";
import { toFullNumber } from "@shared/phone";

/** The number people can find you with. Nobody checks whether it's yours. */
export const NumberForm = () => {
    const dispatch = useDispatch();
    const saved = useSelector(
        (state: RootState) => state.dashboard.me?.phoneNumber ?? null
    );
    const [text, setText] = useState("");
    const [error, setError] = useState("");
    const [setNumber, { isLoading }] = useSetNumberMutation();

    const save = async (number: string | null) => {
        setError("");
        const result = await setNumber({ number });
        if (result.error) return setError(errorText(result.error, {}));
        dispatch(setMyNumber(number));
        setText("");
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const number = toFullNumber(text);
        if (number) return save(number);
        setError(
            "That number isn’t complete. Outside India, start with + and the country code."
        );
    };

    return (
        <>
            <p className="text-soft text-pretty">
                {saved
                    ? `People who know ${formatAddress(saved)} can find you.`
                    : "Add your number, so people who only know that can find you. It’s optional, and we don’t send a code."}
            </p>
            {saved ? (
                <Button
                    variant="quiet"
                    disabled={isLoading}
                    onClick={() => save(null)}
                >
                    Remove number
                </Button>
            ) : (
                <form
                    onSubmit={submit}
                    className="flex w-full flex-wrap items-end gap-3"
                >
                    <div className="min-w-50 flex-1">
                        <TextField
                            label="Phone number"
                            type="tel"
                            autoComplete="tel"
                            placeholder="98765 43210"
                            maxLength={24}
                            required
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                        />
                    </div>
                    <Button type="submit" disabled={isLoading}>
                        {isLoading ? "Saving..." : "Save"}
                    </Button>
                </form>
            )}
            <FormError>{error}</FormError>
        </>
    );
};
