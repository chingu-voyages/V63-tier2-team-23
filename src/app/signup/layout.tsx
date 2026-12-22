import type { ReactNode } from "react";
import { redirectAuthenticatedUser } from "@/utils/supabase/auth-redirect";

export default async function SignupLayout({ children }: Readonly<{ children: ReactNode }>) {
  await redirectAuthenticatedUser();
  return children;
}
