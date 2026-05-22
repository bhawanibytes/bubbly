import { ButtonLink } from "@components/ui/Button";

const TEXT = "Let’s chat on Bubbly:";

/** Opens the visitor's own mail or messages app. Bubbly itself sends nothing. */
export const InviteLink = ({ address }: { address: string }) => {
    const isEmail = address.includes("@");
    const text = encodeURIComponent(`${TEXT} ${window.location.origin}`);
    return (
        <ButtonLink
            external
            href={
                isEmail
                    ? `mailto:${encodeURIComponent(address)}?subject=Bubbly&body=${text}`
                    : `sms:${address}?&body=${text}`
            }
        >
            {isEmail ? "Invite by email" : "Invite by SMS"}
        </ButtonLink>
    );
};
