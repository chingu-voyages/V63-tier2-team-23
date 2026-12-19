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
  location: "Lagos, Nigeria",
  age_range: "25_34" as const,
  industry: "technology" as const,
  referral_source: "social_media" as const,
  first_time_attendee: false,
  checked_in_at: null,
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

  const supabaseClient = Object.assign(createMockSupabaseClient(), {
    from,
  }) as ReturnType<typeof createMockSupabaseClient>;

  const store = makeStore(supabaseClient);

  return { store, from, update, updateQuery };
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

describe("EditAttendeePage", () => {
  it("loads attendee details and displays the formatted registration ID", async () => {
    const { store, from } = setup();

    render(<EditAttendeePage />, { store });

    expect(await screen.findByDisplayValue("Alex Morgan")).toBeInTheDocument();
    expect(screen.getByDisplayValue("alex@example.com")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Lagos, Nigeria")).toBeInTheDocument();
    expect(screen.getByLabelText("Age range (optional)")).toHaveValue("25_34");
    expect(screen.getByLabelText("Industry (optional)")).toHaveValue("technology");
    expect(screen.getByLabelText("How did you hear about us? (optional)")).toHaveValue(
      "social_media",
    );
    expect(screen.getByLabelText("First-time attendee")).not.toBeChecked();

    expect(screen.getByText("Registration ID: REG-001")).toBeInTheDocument();
    expect(screen.queryByLabelText("Registration ID")).not.toBeInTheDocument();
    expect(screen.queryByText("Update the attendee's details below.")).not.toBeInTheDocument();
    expect(from).toHaveBeenCalledWith("attendees");
  });

  it("updates attendee details using the correct event and registration IDs", async () => {
    const user = userEvent.setup();
    const { store, update, updateQuery } = setup();

    render(<EditAttendeePage />, { store });

    const nameInput = await screen.findByDisplayValue("Alex Morgan");
    const emailInput = screen.getByDisplayValue("alex@example.com");
    const locationInput = screen.getByDisplayValue("Lagos, Nigeria");

    await user.clear(nameInput);
    await user.type(nameInput, "Updated Name");

    await user.clear(emailInput);
    await user.type(emailInput, "updated@example.com");

    await user.clear(locationInput);
    await user.type(locationInput, "Abuja, Nigeria");

    await user.selectOptions(screen.getByLabelText("Age range (optional)"), "35_44");
    await user.selectOptions(screen.getByLabelText("Industry (optional)"), "finance");
    await user.selectOptions(
      screen.getByLabelText("How did you hear about us? (optional)"),
      "referral",
    );
    await user.click(screen.getByLabelText("First-time attendee"));

    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(update).toHaveBeenCalledWith({
        name: "Updated Name",
        email: "updated@example.com",
        location: "Abuja, Nigeria",
        age_range: "35_44",
        industry: "finance",
        referral_source: "referral",
        first_time_attendee: true,
      });

      expect(updateQuery.eq).toHaveBeenNthCalledWith(1, "event_id", "event-123");
      expect(updateQuery.eq).toHaveBeenNthCalledWith(2, "registration_id", "001");
      expect(push).toHaveBeenCalledWith("/events/event-123/attendees");
    });
  });

  it("shows a confirmation dialog when cancelling with unsaved changes", async () => {
    const user = userEvent.setup();
    const { store } = setup();

    render(<EditAttendeePage />, { store });

    const nameInput = await screen.findByDisplayValue("Alex Morgan");

    await user.clear(nameInput);
    await user.type(nameInput, "Changed Name");

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(await screen.findByText("Discard unsaved changes?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Keep editing" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Discard changes" })).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("closes the confirmation dialog when choosing to keep editing", async () => {
    const user = userEvent.setup();
    const { store } = setup();

    render(<EditAttendeePage />, { store });

    const nameInput = await screen.findByDisplayValue("Alex Morgan");

    await user.clear(nameInput);
    await user.type(nameInput, "Changed Name");

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await user.click(await screen.findByRole("button", { name: "Keep editing" }));

    expect(screen.queryByText("Discard unsaved changes?")).not.toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("discards changes and returns to the attendees list when confirmed", async () => {
    const user = userEvent.setup();
    const { store } = setup();

    render(<EditAttendeePage />, { store });

    const nameInput = await screen.findByDisplayValue("Alex Morgan");

    await user.clear(nameInput);
    await user.type(nameInput, "Changed Name");

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await user.click(await screen.findByRole("button", { name: "Discard changes" }));

    expect(push).toHaveBeenCalledWith("/events/event-123/attendees");
  });
});
