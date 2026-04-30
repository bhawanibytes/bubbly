import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import { isTrialNumber } from "@shared/types/trial";

/** True for someone who tries Bubbly without an account. */
export const useIsTrial = () =>
    useSelector((state: RootState) =>
        isTrialNumber(state.dashboard.userNumber)
    );
