import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { isTrialEmail } from "@shared/types/trial";

/** True for someone who tries Bubbly without an account. */
export const useIsTrial = () =>
    useSelector((state: RootState) =>
        isTrialEmail(state.dashboard.me?.email ?? "")
    );
