import EventListPage from "@/app/events/page";
import { screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createMockSupabaseClient, render as renderWithStoreProvider } from "@/test/test-utils";
import { makeStore } from "@/store";

const { push } = vi.hoisted(() => ({
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn().mockReturnValue({
    push,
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
});

describe("EventListPage", () => {
  beforeEach(() => {
    push.mockClear();
  });

  describe("signOut", () => {
    it("should call signOut and redirect to the home page after successful signOut", async () => {
      renderWithStoreProvider(<EventListPage />, { store });

      const logOutButton = screen.getByRole("button", {
        name: "Log out",
      });

      await userEvent.click(logOutButton);

      await waitFor(() => {
        expect(push).toHaveBeenCalledWith("/");
      });
    });
  });
});
