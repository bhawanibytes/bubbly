import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { useFindPeopleQuery } from "@features/chats/chatApi";
import { errorText } from "@components/auth/errors";
import { FormError } from "@components/ui/fields";
import { formatAddress, openPerson } from "@/lib/people";
import ChatTile from "./ChatTile";
import { InviteLink } from "./InviteLink";

const TYPING_PAUSE = 500;

/** Looks up a complete email address or number that is in no chat or contact. */
export const FindPeople = ({
    address,
    onOpen,
}: {
    address: string;
    onOpen: () => void;
}) => {
    const me = useSelector((state: RootState) => state.dashboard.me);
    const [settled, setSettled] = useState("");
    const isMine = address === me?.email || address === me?.phoneNumber;
    const { currentData, error, isFetching } = useFindPeopleQuery(
        { address: settled },
        { skip: isMine || settled !== address }
    );

    // someone may still be typing: a@b.co, a@b.com
    useEffect(() => {
        const timer = setTimeout(() => setSettled(address), TYPING_PAUSE);
        return () => clearTimeout(timer);
    }, [address]);

    if (error && !isFetching) {
        return (
            <div className="px-2.5 py-2">
                <FormError>{errorText(error, {})}</FormError>
            </div>
        );
    }
    const people = currentData?.data.people;
    if (!people && !isMine) {
        return (
            <p role="status" className="text-soft px-2.5 py-2 text-[15px]">
                Searching...
            </p>
        );
    }

    const isNumber = !address.includes("@");
    if (!people?.length) {
        return (
            <div className="flex flex-col items-start gap-3 px-2.5 py-2">
                <p className="text-soft text-[15px]">
                    {isMine
                        ? "That’s you."
                        : `Nobody here uses ${formatAddress(address)}.`}
                    {isNumber && !isMine && " Try their email address."}
                </p>
                {!isMine && <InviteLink address={address} />}
            </div>
        );
    }
    return (
        <>
            {people.map((person) => (
                <ChatTile
                    key={person.id}
                    person={openPerson(person)}
                    name={person.name}
                    detail={person.email}
                    onOpen={onOpen}
                />
            ))}
            {isNumber && (
                <p className="text-soft px-2.5 py-2 text-sm">
                    Phone numbers aren’t confirmed. Check that it’s the right
                    person before you write.
                </p>
            )}
        </>
    );
};
