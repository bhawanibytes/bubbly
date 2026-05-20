import { API } from "@/lib/api";
import { ButtonLink } from "@components/ui/Button";
import { GoogleLogo } from "./GoogleLogo";

/** Logs in, or creates an account. The form below it is the other way. */
export const GoogleButton = () => (
    <>
        <ButtonLink href={`${API}/google/login`} external variant="quiet">
            <GoogleLogo />
            Continue with Google
        </ButtonLink>
        <p className="text-soft before:bg-line after:bg-line flex items-center gap-3 text-sm before:h-px before:flex-1 after:h-px after:flex-1">
            or
        </p>
    </>
);
