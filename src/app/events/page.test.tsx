import EventListPage from "@/app/events/page";
import { screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createMockSupabaseClient, render as renderWithStoreProvider } from "@/test/test-utils";
import { makeStore } from "@/store";
import { sessionChanged } from "@/store/slice/auth";
import type { AuthUser } from "@supabase/supabase-js";

const mockUser = {
  id: "11111111-1111-1111-1111-111111111111",
  aud: "authenticated",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
  email: "example@example.com",
} satisfies AuthUser;

const { replace } = vi.hoisted(() => ({
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn().mockReturnValue({
    replace,
  }),
}));

vi.mock("@/libs/auth/useAuth", () => ({
  useAuth: vi.fn(),
}));

let store: ReturnType<typeof makeStore>;
let supabaseClient: ReturnType<typeof createMockSupabaseClient>;

beforeEach(() => {
  supabaseClient = createMockSupabaseClient();
  store = makeStore(supabaseClient);
  store.dispatch(sessionChanged(null));
});

describe("EventListPage", () => {
  beforeEach(() => {
    replace.mockClear();
  });

  describe("signOut", () => {
    it("should call signOut and redirect to the home page after successful signOut", async () => {
      store.dispatch(sessionChanged(mockUser));
      renderWithStoreProvider(<EventListPage />, { store });

      const logOutButton = screen.getByRole("button", {
        name: "Log out",
      });

      await userEvent.click(logOutButton);

      await waitFor(() => {
        expect(replace).toHaveBeenCalledWith("/");
      });
    });
  });

  it("does not render protected content while checking the session", () => {
    const loadingStore = makeStore(supabaseClient);
    const { container } = renderWithStoreProvider(<EventListPage />, { store: loadingStore });

    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("heading", { name: "My events" })).not.toBeInTheDocument();
  });

  it("redirects unauthenticated users home without rendering protected content", async () => {
    renderWithStoreProvider(<EventListPage />, { store });

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/"));
    expect(screen.queryByRole("heading", { name: "My events" })).not.toBeInTheDocument();
  });
});
