import { screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

import AttendeeListPage from "@/app/events/[id]/attendees/page";
import { makeStore } from "@/store";
import { createMockSupabaseClient, render } from "@/test/test-utils";

const { push } = vi.hoisted(() => ({
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "event-123" }),
  useRouter: () => ({ push }),
}));

const mockAttendees = [
  {
    event_id: "event-123",
    registration_id: "001",
    name: "Alex Morgan",
    email: "alex@example.com",
    status: "registered",
  },
  {
    event_id: "event-123",
    registration_id: "002",
    name: "Jamie Lee",
    email: "jamie@example.com",
    status: "cancelled",
  },
];

const CANCEL_TITLE = "Cancel registration?";
const CANCEL_MESSAGE =
  "Alex Morgan will be marked Cancelled and excluded from active attendance totals. You can reinstate this registration.";

function setup() {
  const selectQuery = {
    eq: vi.fn().mockResolvedValue({
      data: mockAttendees,
      status: 200,
      error: null,
    }),
  };

  const updateQuery = {
    eq: vi.fn(),
  };

  updateQuery.eq.mockReturnValueOnce(updateQuery).mockResolvedValue({
    status: 204,
    error: null,
  });

  const update = vi.fn().mockReturnValue(updateQuery);

  const from = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnValue(selectQuery),
    update,
  });

  const supabaseClient = Object.assign(createMockSupabaseClient(), {
    from,
  }) as ReturnType<typeof createMockSupabaseClient>;

  const store = makeStore(supabaseClient);

  store.dispatch({
    type: "auth/sessionChanged",
    payload: {
      id: "user-123",
      aud: "authenticated",
      role: "authenticated",
      email: "test@example.com",
      app_metadata: {},
      user_metadata: {},
      created_at: "2026-01-01T00:00:00.000Z",
    },
  });

  return { store, update, updateQuery };
}

beforeEach(() => {
  vi.clearAllMocks();

  if (!document.getElementById("dialog")) {
    const dialogRoot = document.createElement("div");
    dialogRoot.id = "dialog";
    document.body.appendChild(dialogRoot);
  }
});

afterEach(() => {
  document.getElementById("dialog")?.remove();
});

describe("AttendeeListPage registration actions", () => {
  it("opens the Actions menu with the expected options", async () => {
    const user = userEvent.setup();
    const { store } = setup();

    render(<AttendeeListPage />, { store });

    await screen.findByText("Alex Morgan");

    expect(screen.queryByRole("button", { name: "Edit attendee" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel registration" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Actions/ }));

    expect(screen.getByRole("menuitem", { name: "Edit attendee" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Cancel registration" })).toBeInTheDocument();

    await user.click(screen.getByRole("menuitem", { name: "Close menu" }));

    expect(screen.queryByRole("menuitem", { name: "Edit attendee" })).not.toBeInTheDocument();
  });

  it("navigates to the edit page from the Actions menu", async () => {
    const user = userEvent.setup();
    const { store } = setup();

    render(<AttendeeListPage />, { store });

    await screen.findByText("Alex Morgan");

    await user.click(screen.getByRole("button", { name: /Actions/ }));
    await user.click(screen.getByRole("menuitem", { name: "Edit attendee" }));

    expect(push).toHaveBeenCalledWith("attendees/001/edit");
  });

  it("shows a confirmation dialog when cancelling a registration", async () => {
    const user = userEvent.setup();
    const { store, update } = setup();

    render(<AttendeeListPage />, { store });

    await screen.findByText("Alex Morgan");

    await user.click(screen.getByRole("button", { name: /Actions/ }));
    await user.click(screen.getByRole("menuitem", { name: "Cancel registration" }));

    expect(await screen.findByText(CANCEL_TITLE)).toBeInTheDocument();
    expect(screen.getByText(CANCEL_MESSAGE)).toBeInTheDocument();

    expect(update).not.toHaveBeenCalled();
  });

  it("does not update the registration when cancellation is dismissed", async () => {
    const user = userEvent.setup();
    const { store, update } = setup();

    render(<AttendeeListPage />, { store });

    await screen.findByText("Alex Morgan");

    await user.click(screen.getByRole("button", { name: /Actions/ }));
    await user.click(screen.getByRole("menuitem", { name: "Cancel registration" }));

    await user.click(await screen.findByRole("button", { name: "Keep registration" }));

    expect(screen.queryByText(CANCEL_TITLE)).not.toBeInTheDocument();

    expect(update).not.toHaveBeenCalled();
  });

  it("updates only the status to cancelled after confirmation", async () => {
    const user = userEvent.setup();
    const { store, update, updateQuery } = setup();

    render(<AttendeeListPage />, { store });

    await screen.findByText("Alex Morgan");

    await user.click(screen.getByRole("button", { name: /Actions/ }));
    await user.click(screen.getByRole("menuitem", { name: "Cancel registration" }));

    const dialogRoot = document.getElementById("dialog");
    expect(dialogRoot).not.toBeNull();

    await user.click(
      within(dialogRoot as HTMLElement).getByRole("button", {
        name: "Cancel registration",
      }),
    );

    await waitFor(() => {
      expect(update).toHaveBeenCalledWith({
        status: "cancelled",
      });

      expect(updateQuery.eq).toHaveBeenCalledWith("event_id", "event-123");
      expect(updateQuery.eq).toHaveBeenCalledWith("registration_id", "001");
    });
  });

  it("reinstates a cancelled registration without showing a dialog", async () => {
    const user = userEvent.setup();
    const { store, update, updateQuery } = setup();

    render(<AttendeeListPage />, { store });

    await screen.findByText("Alex Morgan");

    await user.click(screen.getByRole("button", { name: "Reinstate" }));

    await waitFor(() => {
      expect(update).toHaveBeenCalledWith({
        status: "registered",
      });

      expect(updateQuery.eq).toHaveBeenCalledWith("event_id", "event-123");
      expect(updateQuery.eq).toHaveBeenCalledWith("registration_id", "002");
    });

    expect(screen.queryByText(CANCEL_TITLE)).not.toBeInTheDocument();
  });

  it("preserves attendee search by name and registration ID", async () => {
    const user = userEvent.setup();
    const { store } = setup();

    render(<AttendeeListPage />, { store });

    await screen.findByText("Alex Morgan");

    const search = screen.getByRole("textbox", {
      name: "Search attendees",
    });

    await user.type(search, "Jamie");

    expect(screen.getByText("Jamie Lee")).toBeInTheDocument();
    expect(screen.queryByText("Alex Morgan")).not.toBeInTheDocument();

    await user.clear(search);
    await user.type(search, "REG-001");

    expect(screen.getByText("Alex Morgan")).toBeInTheDocument();
    expect(screen.queryByText("Jamie Lee")).not.toBeInTheDocument();
  });
});
