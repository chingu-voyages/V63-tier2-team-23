import { screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

import EditAttendeePage from "@/app/events/[id]/attendees/[registration_id]/edit/page";
import { makeStore } from "@/store";
import { createMockSupabaseClient, render } from "@/test/test-utils";

const { push } = vi.hoisted(() => ({
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({
    id: "event-123",
    registration_id: "001",
  }),
  useRouter: () => ({ push }),
}));

const mockAttendee = {
  event_id: "event-123",
  registration_id: "001",
  name: "Alex Morgan",
  email: "alex@example.com",
  status: "registered" as const,
};

function setup() {
  const single = vi.fn().mockResolvedValue({
    data: mockAttendee,
    status: 200,
  });

  const selectQuery = {
    eq: vi.fn().mockReturnThis(),
    single,
  };

  let updateCount = 0;

  const updateQuery = {
    eq: vi.fn(() => {
      updateCount += 1;

      if (updateCount === 2) {
        return Promise.resolve({
          status: 204,
          error: null,
        });
      }

      return updateQuery;
    }),
  };

  const update = vi.fn().mockReturnValue(updateQuery);

  const from = vi.fn().mockReturnValue({
    select: vi.fn().mockReturnValue(selectQuery),
    update,
  });

  const supabaseClient = Object.assign(createMockSupabaseClient(), { from }) as ReturnType<
    typeof createMockSupabaseClient
  >;

  const store = makeStore(supabaseClient);

  return { store, from, update, updateQuery };
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("EditAttendeePage", () => {
  it("loads attendee details and displays the registration ID as read-only", async () => {
    const { store, from } = setup();

    render(<EditAttendeePage />, { store });

    expect(await screen.findByDisplayValue("Alex Morgan")).toBeInTheDocument();
    expect(screen.getByDisplayValue("alex@example.com")).toBeInTheDocument();

    const registrationId = screen.getByLabelText("Registration ID");

    expect(registrationId).toHaveValue("001");
    expect(registrationId).toHaveAttribute("readonly");

    expect(from).toHaveBeenCalledWith("attendees");
  });

  it("updates attendee details using the correct event and registration IDs", async () => {
    const user = userEvent.setup();
    const { store, update, updateQuery } = setup();

    render(<EditAttendeePage />, { store });

    const nameInput = await screen.findByDisplayValue("Alex Morgan");
    const emailInput = screen.getByDisplayValue("alex@example.com");

    await user.clear(nameInput);
    await user.type(nameInput, "Updated Name");

    await user.clear(emailInput);
    await user.type(emailInput, "updated@example.com");

    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(update).toHaveBeenCalledWith({
        name: "Updated Name",
        email: "updated@example.com",
      });

      expect(updateQuery.eq).toHaveBeenNthCalledWith(1, "event_id", "event-123");

      expect(updateQuery.eq).toHaveBeenNthCalledWith(2, "registration_id", "001");

      expect(push).toHaveBeenCalledWith("/events/event-123/attendees");
    });
  });
});
