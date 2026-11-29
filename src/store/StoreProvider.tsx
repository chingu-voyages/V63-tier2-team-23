"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./index";
import { createClient } from "@supabase/supabase-js";
import { initializeAuth } from "./slice/auth/actions";
import { sessionChanged } from "./slice/auth";

export default function StoreProvider({ children }: { children: ReactNode }) {
  const [supabaseClient] = useState(() =>
    createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    ),
  );
  const [store] = useState(() => makeStore(supabaseClient));

  useEffect(() => {
    store.dispatch(initializeAuth());

    const { data } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      store.dispatch(sessionChanged(session?.user ?? null));
    });

    return () => data.subscription.unsubscribe();
  }, [store, supabaseClient]);

  return <Provider store={store}>{children}</Provider>;
}
