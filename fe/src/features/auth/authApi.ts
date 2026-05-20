import { baseQuery } from "@baseApi";
import Response from "@shared/types/response.type";
import { createApi } from "@reduxjs/toolkit/query/react";
import {
    ForgetPinBody,
    LoginBody,
    LoginLinkBody,
    SetPinBody,
    SignupBody,
    UseLoginLinkBody,
    VerifyForgetPinBody,
    VerifySignupBody,
} from "@shared/types/body/auth.type";

export const authApi = createApi({
    reducerPath: "authApi", // optional: name in store
    baseQuery: baseQuery,
    endpoints: (builder) => ({
        register: builder.mutation<Response, SignupBody>({
            query: (data) => ({
                url: "/signup",
                method: "POST",
                body: data,
            }),
        }),
        verifyUser: builder.mutation<Response, VerifySignupBody>({
            query: (data) => ({
                url: "/verify-signup",
                method: "POST",
                body: data,
            }),
        }),
        loginUser: builder.mutation<Response, LoginBody>({
            query: (data) => ({
                url: "/login",
                method: "POST",
                body: data,
            }),
        }),
        requestLoginLink: builder.mutation<Response, LoginLinkBody>({
            query: (body) => ({ url: "/login-link", method: "POST", body }),
        }),
        // "use" at the start would make its hook useUse...
        openLoginLink: builder.mutation<Response, UseLoginLinkBody>({
            query: (body) => ({ url: "/use-login-link", method: "POST", body }),
        }),
        requestPinCode: builder.mutation<Response, ForgetPinBody>({
            query: (body) => ({ url: "/forget-pin", method: "POST", body }),
        }),
        verifyPinCode: builder.mutation<Response, VerifyForgetPinBody>({
            query: (body) => ({
                url: "/verify-forget-pin",
                method: "POST",
                body,
            }),
        }),
        setPin: builder.mutation<Response, SetPinBody>({
            query: (body) => ({ url: "/set-pin", method: "POST", body }),
        }),
        logoutUser: builder.mutation<Response, void>({
            query: () => ({ url: "/logout", method: "POST" }),
        }),
    }),
});

export const {
    useRegisterMutation,
    useVerifyUserMutation,
    useLoginUserMutation,
    useRequestLoginLinkMutation,
    useOpenLoginLinkMutation,
    useRequestPinCodeMutation,
    useVerifyPinCodeMutation,
    useSetPinMutation,
    useLogoutUserMutation,
} = authApi;
