import { useState, type ReactNode } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useLogoutUserMutation } from "@features/auth/authApi";
import {
    setActiveMenu,
    type ImportResult,
} from "@features/dashboard/dashboardSlice";
import { useIsTrial } from "@features/dashboard/useIsTrial";
import Button, { ButtonLink } from "@components/ui/Button";
import { FormError } from "@components/ui/fields";
import { setTheme, useTheme, type Theme } from "@/lib/theme";
import { BackButton } from "./BackButton";
import { ImportContacts } from "./ImportContacts";
import { NumberForm } from "./NumberForm";

const THEMES: [Theme, string][] = [
    ["system", "Same as device"],
    ["light", "Light"],
    ["dark", "Dark"],
];

const IMPORT_ERRORS: Partial<Record<ImportResult, string>> = {
    "not-allowed":
        "Bubbly wasn’t allowed to see your contacts. Import again and tick the contacts box on Google’s page.",
    failed: "Your contacts didn’t import. Nothing was changed. Try again.",
};

const Setting = ({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) => (
    <section className="flex flex-col items-start gap-3">
        <h2 className="text-lg font-semibold">{title}</h2>
        {children}
    </section>
);

export const SettingMainContent = () => {
    const dispatch = useDispatch();
    const theme = useTheme();
    const isTrial = useIsTrial();
    const [logoutUser, { isLoading, error }] = useLogoutUserMutation();
    const [isLeaving, setIsLeaving] = useState(false);
    const { me, contacts, names, contactIntegration, importResult } =
        useSelector((state: RootState) => state.dashboard);
    const count = contacts.length;
    const here = Object.keys(names).length;

    const logOut = async () => {
        const result = await logoutUser();
        if (result.error) return;
        setIsLeaving(true);
        // a full page load also empties the store
        window.location.assign(isTrial ? "/" : "/login");
    };

    return (
        <div className="h-full overflow-y-auto px-5 py-4 md:py-12">
            <div className="-ml-2 pb-2 md:hidden">
                <BackButton
                    onClick={() =>
                        dispatch(setActiveMenu({ selectedMenu: "chat" }))
                    }
                />
            </div>
            <div className="mx-auto max-w-140">
                <h1 className="text-3xl font-semibold tracking-tight">
                    Settings
                </h1>
                <div className="mt-8 flex flex-col gap-9">
                    {!isTrial && (
                        <Setting title="Contacts">
                            <p className="text-soft text-pretty">
                                {count > 0
                                    ? `${count} ${count === 1 ? "contact" : "contacts"}, ${here} on Bubbly. Import again after you add new people.`
                                    : contactIntegration
                                      ? "Your Google account has no contacts with an email address or a phone number."
                                      : "Import your contacts to see names and find who is on Bubbly."}
                            </p>
                            <ImportContacts />
                            <FormError>
                                {importResult && IMPORT_ERRORS[importResult]}
                            </FormError>
                        </Setting>
                    )}
                    {!isTrial && (
                        <Setting title="Your phone number">
                            <NumberForm />
                        </Setting>
                    )}
                    <Setting title="Appearance">
                        <div
                            role="radiogroup"
                            aria-label="Appearance"
                            className="bg-field flex rounded-xl p-1"
                        >
                            {THEMES.map(([value, label]) => (
                                <label
                                    key={value}
                                    className="has-checked:bg-raised has-focus-visible:outline-text text-soft has-checked:text-text cursor-pointer rounded-lg px-3.5 py-2 text-[15px] font-medium whitespace-nowrap has-checked:shadow-sm has-focus-visible:outline-2"
                                >
                                    <input
                                        type="radio"
                                        name="theme"
                                        value={value}
                                        checked={theme === value}
                                        onChange={() => setTheme(value)}
                                        className="sr-only"
                                    />
                                    {label}
                                </label>
                            ))}
                        </div>
                    </Setting>
                    <Setting title={isTrial ? "Trial" : "Account"}>
                        <p className="text-soft text-pretty">
                            {isTrial
                                ? "The people here are samples and reply automatically. Your messages are deleted after a day, or now if you end the trial."
                                : `You’re logged in as ${me?.name}, ${me?.email}. People you chat with see both.`}
                        </p>
                        <div className="flex flex-wrap gap-3">
                            {isTrial && (
                                <ButtonLink href="/signup">
                                    Create an account
                                </ButtonLink>
                            )}
                            <Button
                                variant="quiet"
                                disabled={isLoading || isLeaving}
                                onClick={logOut}
                            >
                                {isTrial ? "End trial" : "Log out"}
                            </Button>
                        </div>
                        <FormError>
                            {error &&
                                (isTrial
                                    ? "The trial didn’t end. Try again."
                                    : "You’re still logged in. Try again.")}
                        </FormError>
                    </Setting>
                </div>
            </div>
        </div>
    );
};
