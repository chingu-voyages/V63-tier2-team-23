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

const { replace, push } = vi.hoisted(() => ({
  replace: vi.fn(),
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn().mockReturnValue({
    replace,
    push,
  }),
}));

const mockEvents = [
  {
    id: "22222222-2222-4222-8222-222222222222",
    user_id: mockUser.id,
    title: "Community Garden Workshop",
    description: "Learn about community gardening.",
    event_date: "2027-04-10",
    start_time: "10:00:00",
    end_time: "12:00:00",
    event_type: "in_person",
    location: "Riverside Community Garden",
    meeting_link: null,
    capacity: 25,
    created_at: "2026-12-01T10:00:00Z",
  },
];

let store: ReturnType<typeof makeStore>;
let supabaseClient: ReturnType<typeof createMockSupabaseClient>;
let mockFrom: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.clearAllMocks();

  const select = vi.fn().mockResolvedValue({
    data: [],
    status: 200,
    statusText: "OK",
  });

  mockFrom = vi.fn().mockReturnValue({ select });

  supabaseClient = Object.assign(createMockSupabaseClient(), {
    from: mockFrom,
  }) as ReturnType<typeof createMockSupabaseClient>;

  store = makeStore(supabaseClient);
  store.dispatch(sessionChanged(null));
});

describe("EventListPage", () => {
  describe("authentication", () => {
    it("redirects unauthenticated users to login without rendering protected content", async () => {
      renderWithStoreProvider(<EventListPage />, { store });

      await waitFor(() => {
        expect(replace).toHaveBeenCalledWith("/login");
      });

      expect(screen.queryByRole("heading", { name: "My events" })).not.toBeInTheDocument();
    });

    it("does not render protected content while checking the session", () => {
      const loadingStore = makeStore(supabaseClient);

      const { container } = renderWithStoreProvider(<EventListPage />, {
        store: loadingStore,
      });

      expect(container).toBeEmptyDOMElement();
      expect(screen.queryByRole("heading", { name: "My events" })).not.toBeInTheDocument();
    });
  });

  describe("events list", () => {
    it("loads and displays the authenticated user's events", async () => {
      const select = vi.fn().mockResolvedValue({
        data: mockEvents,
        status: 200,
        statusText: "OK",
      });

      mockFrom.mockReturnValue({ select });

      store.dispatch(sessionChanged(mockUser));

      renderWithStoreProvider(<EventListPage />, { store });

      expect(await screen.findByText("Community Garden Workshop")).toBeInTheDocument();
      expect(screen.getByText("Riverside Community Garden")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /view event/i })).toHaveAttribute(
        "href",
        `/events/${mockEvents[0].id}`,
      );

      expect(mockFrom).toHaveBeenCalledWith("events");
      expect(select).toHaveBeenCalled();
    });

    it("shows the empty state when the user has no events", async () => {
      store.dispatch(sessionChanged(mockUser));

      renderWithStoreProvider(<EventListPage />, { store });

      expect(await screen.findByText("Your first event starts here.")).toBeInTheDocument();

      expect(screen.getByText("You haven’t created any events yet.")).toBeInTheDocument();
    });

    it("navigates to the create event page from the empty state", async () => {
      const user = userEvent.setup();

      store.dispatch(sessionChanged(mockUser));

      renderWithStoreProvider(<EventListPage />, { store });

      const createButton = await screen.findByRole("button", {
        name: "Create your first event",
      });

      await user.click(createButton);

      expect(push).toHaveBeenCalledWith("/events/new");
    });

    it("shows an error and allows retrying when loading events fails", async () => {
      const select = vi
        .fn()
        .mockResolvedValueOnce({
          data: null,
          status: 500,
          statusText: "Internal Server Error",
        })
        .mockResolvedValueOnce({
          data: [],
          status: 200,
          statusText: "OK",
        });

      mockFrom.mockReturnValue({ select });

      const user = userEvent.setup();
      store.dispatch(sessionChanged(mockUser));

      renderWithStoreProvider(<EventListPage />, { store });

      expect(await screen.findByRole("alert")).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Try again" }));

      expect(await screen.findByText("Your first event starts here.")).toBeInTheDocument();

      expect(select).toHaveBeenCalledTimes(2);
    });
  });

  describe("signOut", () => {
    it("redirects to the home page after successful signOut", async () => {
      const user = userEvent.setup();

      store.dispatch(sessionChanged(mockUser));

      renderWithStoreProvider(<EventListPage />, { store });

      const logOutButton = screen.getByRole("button", {
        name: "Log out",
      });

      await user.click(logOutButton);

      await waitFor(() => {
        expect(replace).toHaveBeenCalledWith("/");
      });
    });
  });
});
