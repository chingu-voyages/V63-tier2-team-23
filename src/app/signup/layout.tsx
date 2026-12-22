import type { ReactNode } from "react";
import { Suspense } from "react";
import { RedirectAuthenticatedUser } from "@/utils/supabase/auth-redirect";

export default function SignupLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background p-6">
          <p role="status" className="text-body text-on-surface-variant">
            Checking your session...
          </p>
        </main>
      }
    >
      <RedirectAuthenticatedUser>{children}</RedirectAuthenticatedUser>
    </Suspense>
  );
}
