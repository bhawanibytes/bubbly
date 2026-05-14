import { z } from "zod";
import { isTrialEmail } from "../trial";

// in small letters, so one person can't have two spellings of an address
export const emailAddress = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email())
  .refine((email) => !isTrialEmail(email), "Invalid email address");
const pin = z.string().regex(/^\d{4}$/, "PIN must be 4 digits");
// proves that two steps come from the same browser
const token = z.string().length(64, "Token must be 64 characters");
const code = z.string().regex(/^\d{6}$/, "Code must be 6 digits");

export const SignupSchema = z.object({
  fullname: z.string().trim().min(2, "Name must be at least 2 characters").max(255),
  email: emailAddress,
  pin,
});

export type SignupBody = z.infer<typeof SignupSchema>;

export const VerifySignupSchema = z.object({
  email: emailAddress,
  otp: code,
  token,
});

export type VerifySignupBody = z.infer<typeof VerifySignupSchema>;

export const LoginSchema = z.object({ email: emailAddress, pin });

export type LoginBody = z.infer<typeof LoginSchema>;

export const LoginLinkSchema = z.object({ email: emailAddress });

export type LoginLinkBody = z.infer<typeof LoginLinkSchema>;

export const UseLoginLinkSchema = z.object({ token });

export type UseLoginLinkBody = z.infer<typeof UseLoginLinkSchema>;

export const ForgetPinSchema = z.object({ email: emailAddress });

export type ForgetPinBody = z.infer<typeof ForgetPinSchema>;

export const VerifyForgetPinSchema = z.object({
  email: emailAddress,
  userOtp: code,
});

export type VerifyForgetPinBody = z.infer<typeof VerifyForgetPinSchema>;

export const SetPinSchema = z.object({
  email: emailAddress,
  userPin: pin,
  token,
});

export type SetPinBody = z.infer<typeof SetPinSchema>;
