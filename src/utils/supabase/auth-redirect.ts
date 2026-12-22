import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function redirectAuthenticatedUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (data.user) {
    redirect("/events");
  }
}
