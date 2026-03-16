import { useState, type ComponentProps, type ReactNode } from "react";
import DigitsInput from "./DigitsInput";

const INPUT =
    "placeholder:text-soft h-full w-full min-w-0 bg-transparent outline-none";

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
    <label className="flex flex-col gap-1.5">
        <span className="text-[15px] font-medium">{label}</span>
        <span className="bg-field focus-within:outline-text flex h-12 items-center gap-2 rounded-xl px-3.5 focus-within:outline-2">
            {children}
        </span>
    </label>
);

export const TextField = ({
    label,
    ...input
}: ComponentProps<"input"> & { label: string }) => (
    <Field label={label}>
        <input {...input} className={INPUT} />
    </Field>
);

export const PhoneField = (input: ComponentProps<"input">) => (
    <Field label="Phone number">
        <span className="text-soft">+91</span>
        <DigitsInput
            type="tel"
            autoComplete="tel-national"
            placeholder="98765 43210"
            pattern="[0-9]{10}"
            title="10 digits, without +91"
            maxLength={10}
            required
            {...input}
            className={INPUT}
        />
    </Field>
);

interface CodeFieldProps extends ComponentProps<"input"> {
    label: string;
    length: number;
}

export const CodeField = ({ label, length, ...input }: CodeFieldProps) => (
    <Field label={label}>
        <DigitsInput
            pattern={`[0-9]{${length}}`}
            title={`${length} digits`}
            maxLength={length}
            required
            {...input}
            className={`${INPUT} tracking-[0.3em]`}
        />
    </Field>
);

/** A 4-digit PIN, hidden until you ask to see it. */
export const PinField = ({
    label,
    ...input
}: ComponentProps<"input"> & { label: string }) => {
    const [isVisible, setIsVisible] = useState(false);
    return (
        <div className="relative">
            <CodeField
                label={label}
                length={4}
                {...input}
                type={isVisible ? "text" : "password"}
            />
            <button
                type="button"
                onClick={() => setIsVisible(!isVisible)}
                className="text-soft hover:text-text absolute right-1.5 bottom-1.5 h-9 rounded-lg px-2.5 text-sm font-medium"
            >
                {isVisible ? "Hide PIN" : "Show PIN"}
            </button>
        </div>
    );
};

export const FormError = ({ children }: { children?: ReactNode }) => (
    <p role="alert" className="text-danger text-[15px] empty:hidden">
        {children}
    </p>
);
