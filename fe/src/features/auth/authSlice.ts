import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// a sign-up that waits for its code
const initialState = {
    email: "",
    token: "", // proves that the code is entered in the browser that signed up
    otpStatus: false, // true while the code screen is shown
};

export const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        codeSent: (
            state,
            action: PayloadAction<{ email: string; token: string }>
        ) => {
            state.email = action.payload.email;
            state.token = action.payload.token;
            state.otpStatus = true;
        },
        backToSignup: (state) => {
            state.otpStatus = false;
        },
    },
});

export const { codeSent, backToSignup } = authSlice.actions;

export default authSlice.reducer;
