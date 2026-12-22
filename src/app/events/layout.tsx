import type { ReactNode } from "react";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirectUnauthenticatedUser } from "@/utils/supabase/auth-redirect";

export const instant = false;

export default function EventsLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div role="status" className="p-6 text-body text-on-surface-variant">
          Checking your session...
        </div>
      }
    >
      <AuthenticatedEvents>{children}</AuthenticatedEvents>
    </Suspense>
  );
}

async function AuthenticatedEvents({ children }: { children: ReactNode }) {
  await connection();
  await redirectUnauthenticatedUser();
  return children;
}
