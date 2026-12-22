import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function redirectAuthenticatedUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (data.user) {
    redirect("/events");
  }
}

export async function redirectUnauthenticatedUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }
}

export async function RedirectAuthenticatedUser({ children }: Readonly<{ children: ReactNode }>) {
  await redirectAuthenticatedUser();
  return children;
}
