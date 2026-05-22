import { baseQuery } from "@baseApi";
import { createApi } from "@reduxjs/toolkit/query/react";
import { SendMessageBody } from "@shared/types/body/message.type";
import { SendDmResponse } from "@shared/types/response/messages.type";
import { CreateDmChatBody } from "@shared/types/body/chat.type";
import { CreateDmChatResponse } from "@shared/types/response/chats.type";
import type { FindPeopleBody } from "@shared/types/body/user.type";
import type { FindPeopleResponse } from "@shared/types/response/user.type";

export const chatApi = createApi({
    reducerPath: "chatApi", // optional: name in store
    baseQuery: baseQuery,
    endpoints: (builder) => ({
        sendDm: builder.mutation<SendDmResponse, SendMessageBody>({
            query: (data) => ({
                url: "/send-dm",
                method: "POST",
                body: data,
            }),
        }),

        // creates dm chat and send message on it.
        createDmChat: builder.mutation<CreateDmChatResponse, CreateDmChatBody>({
            query: (data) => ({
                url: "/create-dm-and-message",
                method: "POST",
                body: data,
            }),
        }),

        findPeople: builder.query<FindPeopleResponse, FindPeopleBody>({
            query: (body) => ({ url: "/find-people", method: "POST", body }),
        }),
    }),
});

export const {
    useSendDmMutation,
    useCreateDmChatMutation,
    useFindPeopleQuery,
} = chatApi;
