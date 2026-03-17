import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// a sign-up that waits for its code
const initialState = {
    number: "",
    token: "", // proves that the code is entered in the browser that signed up
    otpStatus: false, // true while the code screen is shown
};

export const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        codeSent: (
            state,
            action: PayloadAction<{ number: string; token: string }>
        ) => {
            state.number = action.payload.number;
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
