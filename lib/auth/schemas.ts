import { z } from "zod";

export const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(72),
});

export const signupSchema = credentialsSchema.extend({
  display_name: z.string().trim().min(1).max(80),
});

export const emailOnlySchema = z.object({
  email: z.email(),
});

export const newPasswordSchema = z.object({
  password: z.string().min(8).max(72),
});

export const changePasswordSchema = z
  .object({
    current_password: z.string().min(8).max(72),
    password: z.string().min(8).max(72),
    confirm_password: z.string().min(8).max(72),
  })
  .refine((value) => value.password === value.confirm_password, {
    message: "New passwords must match.",
    path: ["confirm_password"],
  })
  .refine((value) => value.password !== value.current_password, {
    message: "Choose a new password that is different from the current one.",
    path: ["password"],
  });
