import { useRef, useState, type ChangeEvent } from "react";
import { useDispatch } from "react-redux";
import { API } from "@/lib/api";
import { setContacts } from "@features/dashboard/dashboardSlice";
import { useImportContactsMutation } from "@features/dashboard/dashboardApi";
import { errorText } from "@components/auth/errors";
import Button, { ButtonLink } from "@components/ui/Button";
import { FormError } from "@components/ui/fields";

const MAX_SIZE = 20 * 1024 * 1024; // contact files can contain photos

/** From Google, or from a file that a phone or mail program exported. */
export const ImportContacts = ({ isCentred = false }) => {
    const dispatch = useDispatch();
    const inputRef = useRef<HTMLInputElement>(null);
    const [importContacts, { isLoading }] = useImportContactsMutation();
    const [error, setError] = useState("");
    const [count, setCount] = useState(0);

    const readFile = async (e: ChangeEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        const file = input.files?.[0];
        if (!file) return;
        setError("");
        setCount(0);
        try {
            if (file.size > MAX_SIZE) {
                return setError("This file is too large. The limit is 20 MB.");
            }
            // only needed here, so it isn't part of the page
            const { readContactFile } = await import("@/lib/contactFile");
            const contacts = readContactFile(await file.text());
            if (!contacts.length) {
                return setError(
                    "No contacts found in this file. Choose a .vcf or .csv file with email addresses or numbers."
                );
            }
            const result = await importContacts({ contacts });
            if (result.error) return setError(errorText(result.error, {}));
            dispatch(setContacts(result.data.data.contacts));
            setCount(contacts.length);
        } catch {
            setError("This file can’t be read. Export it again, then retry.");
        } finally {
            input.value = ""; // the same file can be chosen again
        }
    };

    return (
        <div
            className={`flex flex-col gap-3 ${isCentred ? "items-center" : ""}`}
        >
            <div
                className={`flex flex-wrap gap-3 ${isCentred ? "justify-center" : ""}`}
            >
                <ButtonLink href={`${API}/google/auth`} external>
                    Import from Google
                </ButtonLink>
                <Button
                    type="button"
                    variant="quiet"
                    disabled={isLoading}
                    onClick={() => inputRef.current?.click()}
                >
                    {isLoading ? "Importing..." : "Import from a file"}
                </Button>
                <input
                    ref={inputRef}
                    type="file"
                    accept=".vcf,.csv,text/vcard,text/csv"
                    aria-label="Contact file"
                    className="hidden"
                    onChange={readFile}
                />
            </div>
            <p role="status" className="text-soft text-[15px]">
                {count > 0
                    ? `${count} ${count === 1 ? "contact" : "contacts"} imported from the file.`
                    : "A .vcf or .csv file, exported from your phone, Google or Outlook."}
            </p>
            <FormError>{error}</FormError>
        </div>
    );
};
