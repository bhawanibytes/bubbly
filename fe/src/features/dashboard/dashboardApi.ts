import { baseQuery } from "@baseApi";
import { createApi } from "@reduxjs/toolkit/query/react";
import type { ImportContactsBody } from "@shared/types/body/contact.type";
import type { SetNumberBody } from "@shared/types/body/user.type";
import type Response from "@shared/types/response.type";
import type { Contact } from "@shared/types/response/contact.type";
import { fetchAllChatsAndMessages } from "@shared/types/response/messages.type";

export const dashboardApi = createApi({
    reducerPath: "dashboardApi", // optional: name in store
    baseQuery: baseQuery,
    endpoints: (builder) => ({
        initialFetch: builder.query<fetchAllChatsAndMessages, void>({
            query: () => "/all-chat-message",
        }),
        importContacts: builder.mutation<
            { data: { contacts: Contact[] } },
            ImportContactsBody
        >({
            query: (body) => ({
                url: "/import-contacts",
                method: "POST",
                body,
            }),
        }),
        setNumber: builder.mutation<Response, SetNumberBody>({
            query: (body) => ({
                url: "/settings/number",
                method: "POST",
                body,
            }),
        }),
    }),
});

export const {
    useInitialFetchQuery,
    useImportContactsMutation,
    useSetNumberMutation,
} = dashboardApi;
