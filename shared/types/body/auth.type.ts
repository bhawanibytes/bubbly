import { z } from "zod";

// with the country code, so one person can't have two spellings of a number
const phoneNumber = z.string().regex(/^\+[1-9]\d{6,14}$/, "Invalid phone number");
const pin = z.string().regex(/^\d{4}$/, "PIN must be 4 digits");
const code = z.string().regex(/^\d{6}$/, "Code must be 6 digits");

export const SignupSchema = z.object({
  fullname: z.string().trim().min(2, "Name must be at least 2 characters").max(255),
  number: phoneNumber,
  pin,
});

export type SignupBody = z.infer<typeof SignupSchema>;

export const VerifySignupSchema = z.object({ number: phoneNumber, otp: code });

export type VerifySignupBody = z.infer<typeof VerifySignupSchema>;

export const LoginSchema = z.object({ number: phoneNumber, pin });

export type LoginBody = z.infer<typeof LoginSchema>;

export const ForgetPinSchema = z.object({ number: phoneNumber });

export type ForgetPinBody = z.infer<typeof ForgetPinSchema>;

export const VerifyForgetPinSchema = z.object({
  number: phoneNumber,
  userOtp: code,
});

export type VerifyForgetPinBody = z.infer<typeof VerifyForgetPinSchema>;

export const SetPinSchema = z.object({
  number: phoneNumber,
  userPin: pin,
});

export type SetPinBody = z.infer<typeof SetPinSchema>;
