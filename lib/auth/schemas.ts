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
