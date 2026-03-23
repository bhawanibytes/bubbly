import { API } from "@/lib/api";
import { ButtonLink } from "@components/ui/Button";

export const ImportContacts = ({ label = "Import Google contacts" }) => (
    <ButtonLink href={`${API}/google/auth`} external>
        {label}
    </ButtonLink>
);
