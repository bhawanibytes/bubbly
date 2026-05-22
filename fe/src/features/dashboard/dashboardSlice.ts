import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { Contact } from "@shared/types/response/contact.type";
import type { Me } from "@shared/types/response/user.type";
import type { OpenPerson } from "@/lib/people";

export type ActiveMenu = "chat" | "setting";

// how a contact import ended, set by the backend in /dashboard?google=
export type ImportResult = "imported" | "not-allowed" | "failed";

export interface DashboardStateType {
    ActiveMenu: ActiveMenu;
    me: Me | null; // the signed-in user, once the chats are loaded
    contacts: Contact[];
    names: Record<string, string>; // your contacts on Bubbly, by user id
    contactIntegration: boolean;
    importResult: ImportResult | null;
    activePerson: OpenPerson | null;
}

const initialState: DashboardStateType = {
    ActiveMenu: "chat",
    me: null,
    contacts: [],
    names: {},
    contactIntegration: false,
    importResult: null,
    activePerson: null,
};

export const dashboardSlice = createSlice({
    name: "dashboard",
    initialState,
    reducers: {
        setMe: (state, action: PayloadAction<Me>) => {
            state.me = action.payload;
        },
        setMyNumber: (state, action: PayloadAction<string | null>) => {
            if (state.me) state.me.phoneNumber = action.payload;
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
        setContacts: (state, action: PayloadAction<Contact[]>) => {
            state.contacts = action.payload;
            state.names = Object.fromEntries(
                action.payload.flatMap(({ name, account }) =>
                    account ? [[account.id, name]] : []
                )
            );
        },
        setActiveMenu: (
            state,
            action: PayloadAction<{ selectedMenu: ActiveMenu }>
        ) => {
            const { selectedMenu } = action.payload;
            state.ActiveMenu = selectedMenu;
            state.importResult = null;
        },
        // back from Google: open settings, where the result is shown
        showImportResult: (state, action: PayloadAction<ImportResult>) => {
            state.importResult = action.payload;
            state.ActiveMenu = "setting";
        },
        setActivePerson: (state, action: PayloadAction<OpenPerson | null>) => {
            state.activePerson = action.payload;
        },
    },
});

export const {
    setMe,
    setMyNumber,
    updateContactIntegration,
    setContacts,
    setActiveMenu,
    showImportResult,
    setActivePerson,
} = dashboardSlice.actions;
export default dashboardSlice.reducer;
