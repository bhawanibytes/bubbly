import { createSlice } from "@reduxjs/toolkit";
interface InitialState {
  fullname: string;
  number: string;
  pin: number | null;
  otpStatus: boolean;
  otp: number | null;
  token: string;
  // userId: string;
}
const initialState: InitialState = {
  fullname: "",
  number: "",
  pin: null,
  otpStatus: false,
  otp: null,
  token: "",
};
export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    signupFormData: (state, action) => {
      const { fullname, number, pin, token } = action.payload;
      state.fullname = fullname;
      state.number = number;
      state.pin = pin;
      state.token = token;
    },
    verifyFormData: (state, action) => {
      state.otp = action.payload.otp;
    },
    otpStatus: (state, action) => {
      state.otpStatus = action.payload.otpStatus;
    },
  },
});

export const { signupFormData, verifyFormData, otpStatus } = authSlice.actions;

export default authSlice.reducer;
