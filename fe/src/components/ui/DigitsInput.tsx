import type { ComponentProps, FormEvent } from "react";

// an input that drops everything except digits
export default function DigitsInput(props: ComponentProps<"input">) {
    const acceptDigitsOnly = (e: FormEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        input.value = input.value.replace(/\D/g, "");
    };

    return <input inputMode="numeric" onInput={acceptDigitsOnly} {...props} />;
}
