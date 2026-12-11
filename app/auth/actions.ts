"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  changePasswordSchema,
  credentialsSchema,
  emailOnlySchema,
  newPasswordSchema,
  TERMS_VERSION,
  signupSchema,
} from "@/lib/auth/schemas";
import { postAuthDestination } from "@/lib/style-profile/redirect";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type AuthActionState = {
  error: string | null;
  message: string | null;
};

function formValues(formData: FormData) {
  return {
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  };
}

export async function signUp(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const acceptTerms =
    formData.get("accept_terms") === "on" ||
    formData.get("accept_terms") === "true";
  const parsed = signupSchema.safeParse({
    ...formValues(formData),
    display_name: String(formData.get("display_name") ?? ""),
    accept_terms: acceptTerms ? true : false,
  });
  if (!parsed.success) {
    const termsIssue = parsed.error.issues.some(
      (issue) => issue.path[0] === "accept_terms",
    );
    return {
      error: termsIssue
        ? "Agree to the Terms of Service and Privacy Policy to create an account."
        : "Enter your name, a valid email, and a password of at least 8 characters.",
      message: null,
    };
  }

  const termsAcceptedAt = new Date().toISOString();
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        display_name: parsed.data.display_name,
        terms_accepted_at: termsAcceptedAt,
        terms_version: TERMS_VERSION,
      },
    },
  });

  if (error) {
    return { error: error.message, message: null };
  }

  const userId = data.user?.id;
  if (userId) {
    // Audit trail only — feature uploads do not re-fetch this field.
    await supabase
      .from("profiles")
      .update({
        display_name: parsed.data.display_name,
        terms_accepted_at: termsAcceptedAt,
        terms_version: TERMS_VERSION,
      })
      .eq("id", userId);
  }
  redirect(userId ? await postAuthDestination(userId) : "/onboarding");
}

export async function signIn(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = credentialsSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return { error: "Enter a valid email and password.", message: null };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    return { error: error.message, message: null };
  }

  const userId = data.user?.id;
  redirect(userId ? await postAuthDestination(userId) : "/home");
}

export async function signOut() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function requestPasswordReset(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = emailOnlySchema.safeParse({
    email: String(formData.get("email") ?? ""),
  });
  if (!parsed.success) {
    return { error: "Enter a valid email address.", message: null };
  }

  const headerStore = await headers();
  const origin = headerStore.get("origin") ?? "http://localhost:3000";
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/confirm?next=/update-password`,
  });

  if (error) {
    return { error: error.message, message: null };
  }

  return {
    error: null,
    message: "If that email exists, a reset link is on the way.",
  };
}

export async function updatePassword(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = newPasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return {
      error: "Enter a new password of at least 8 characters.",
      message: null,
    };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message, message: null };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  redirect(user?.id ? await postAuthDestination(user.id) : "/home");
}

/** Signed-in account: verify current password, then set a new one. */
export async function changePasswordAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = changePasswordSchema.safeParse({
    current_password: String(formData.get("current_password") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirm_password: String(formData.get("confirm_password") ?? ""),
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0]?.message;
    return {
      error: issue || "Check your current and new passwords.",
      message: null,
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError || !user?.email) {
    return { error: "You need to be signed in to change your password.", message: null };
  }

  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.current_password,
  });
  if (verifyError) {
    return { error: "Current password is incorrect.", message: null };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) {
    return { error: error.message, message: null };
  }

  return { error: null, message: "Password updated." };
}
