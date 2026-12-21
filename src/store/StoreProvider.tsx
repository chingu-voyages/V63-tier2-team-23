"use client";
import { useState, type ReactNode } from "react";
import { Provider } from "react-redux";
import { makeStore } from "./index";
import { createClient } from "@/utils/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

function getSupabaseClient(): SupabaseClient<Database> {
  return createClient();
}

export default function StoreProvider({ children }: { children: ReactNode }) {
  const [supabaseClient] = useState(getSupabaseClient);
  const [store] = useState(() => makeStore(supabaseClient));
  const [serverState] = useState(() => store.getState());

  return (
    <Provider store={store} serverState={serverState}>
      {children}
    </Provider>
  );
}
