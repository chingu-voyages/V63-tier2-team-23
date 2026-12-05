import type { PropsWithChildren, ReactElement } from "react";
import { render as rtlRender, type RenderOptions } from "@testing-library/react";
import { Provider } from "react-redux";
import type { SupabaseClient } from "@supabase/supabase-js";
import { vi } from "vitest";
import { makeStore, type AppStore } from "@/store";

type Options = Omit<RenderOptions, "wrapper"> & {
  store?: AppStore;
};

function createMockSupabaseClient(): SupabaseClient {
  return {
    auth: {
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
    },
  } as unknown as SupabaseClient;
}

function render(ui: ReactElement, { store, ...options }: Options = {}) {
  const testStore = store ?? makeStore(createMockSupabaseClient());

  function Wrapper({ children }: PropsWithChildren) {
    return <Provider store={testStore}>{children}</Provider>;
  }

  return {
    store: testStore,
    ...rtlRender(ui, { wrapper: Wrapper, ...options }),
  };
}

export { createMockSupabaseClient, render };
// export type { MockSupabaseClient };
