"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./index";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { initializeAuth } from "./slice/auth/actions";
import { sessionChanged } from "./slice/auth";
import type { Database } from "@/types/database.types";

declare global {
  interface Window {
    __eventPlannerSupabaseClient?: ReturnType<typeof createClient>;
  }
}

function getSupabaseClient(): SupabaseClient<Database> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

  if (typeof window === "undefined") {
    return createClient(url, key);
  }

  window.__eventPlannerSupabaseClient ??= createClient(url, key);
  return window.__eventPlannerSupabaseClient;
}

export default function StoreProvider({ children }: { children: ReactNode }) {
  const [supabaseClient] = useState(getSupabaseClient);
  const [store] = useState(() => makeStore(supabaseClient));
  const [serverState] = useState(() => store.getState());

  useEffect(() => {
    store.dispatch(initializeAuth());

    const { data } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      store.dispatch(sessionChanged(session?.user ?? null));
    });

    return () => data.subscription.unsubscribe();
  }, [store, supabaseClient]);

  return (
    <Provider store={store} serverState={serverState}>
      {children}
    </Provider>
  );
}
