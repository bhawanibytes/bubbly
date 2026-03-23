import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { MessageTableSelect } from "@shared/types/response/messages.type";

export type ActiveMenu = "chat" | "setting";

export interface StateMessageType extends MessageTableSelect {
    senderOfThisMessage: { phoneNumber: string };
}

export interface DashboardStateType {
    ActiveMenu: ActiveMenu;
    userNumber: string; // the signed-in user
    contacts: Record<string, string> | null;
    contactIntegration: boolean;
    activeContact: string;
}

const initialState: DashboardStateType = {
    ActiveMenu: "chat",
    userNumber: "",
    contacts: {},
    contactIntegration: false,
    activeContact: "",
};

export const dashboardSlice = createSlice({
    name: "dashboard",
    initialState,
    reducers: {
        setUserNumber: (
            state,
            action: PayloadAction<{ userNumber: string }>
        ) => {
            state.userNumber = action.payload.userNumber;
        },
        updateContactIntegration: (
            state,
            action: PayloadAction<{
                contactIntegrationStatus: boolean;
            }>
        ) => {
            const { contactIntegrationStatus } = action.payload;
            state.contactIntegration = contactIntegrationStatus;
        },
        setContacts: (
            state,
            action: PayloadAction<{
                contactRecord: Record<string, string>;
            }>
        ) => {
            const { contactRecord } = action.payload;
            state.contacts = contactRecord;
        },
        setActiveMenu: (
            state,
            action: PayloadAction<{ selectedMenu: ActiveMenu }>
        ) => {
            const { selectedMenu } = action.payload;
            state.ActiveMenu = selectedMenu;
        },
        setActiveContact: (
            state,
            action: PayloadAction<{
                phoneNumber: string;
            }>
        ) => {
            const { phoneNumber } = action.payload;
            state.activeContact = phoneNumber;
        },
    },
});

export const {
    setUserNumber,
    updateContactIntegration,
    setContacts,
    setActiveMenu,
    setActiveContact,
} = dashboardSlice.actions;
export default dashboardSlice.reducer;
