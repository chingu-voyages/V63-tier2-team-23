"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

export type AuthActionState = {
  error: "invalid_credentials" | "user_already_exists" | "unexpected" | null;
  message: string | null;
};

async function signInWithCredentials(email: string, password: string): Promise<AuthActionState> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return {
      error: "invalid_credentials",
      message: "Invalid email or password.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/events");
}

export async function loginAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  return signInWithCredentials(
    String(formData.get("email") ?? ""),
    String(formData.get("password") ?? ""),
  );
}

export async function demoLoginAction(_formData: FormData): Promise<void> {
  const result = await signInWithCredentials("demo@example.com", "password");

  if (result.error) {
    throw new Error("Unable to sign in to the demo account.");
  }
}

export async function signupAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
  });

  if (error?.code === "user_already_exists") {
    return {
      error: "user_already_exists",
      message: "An account with this email already exists.",
    };
  }

  if (error) {
    return {
      error: "unexpected",
      message: "Unable to create your account.",
    };
  }

  if (!data.session) {
    return {
      error: null,
      message: "Check your email to confirm your account.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/events");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/");
}
