import {
  getAttendees,
  addAttendee,
  updateAttendee,
  getAttendeeByRegId,
} from "@/store/slice/attendee/actions";
import { vi } from "vitest";
import { type SupabaseClient, AuthApiError } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";
import { type Attendee } from "@/store/slice/attendee";
import { makeStore } from "@/store";

const query = {
  select: vi.fn(),
  eq: vi.fn(),
  single: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
};

const supabaseClient = {
  from: vi.fn().mockReturnValue(query),
} as unknown as SupabaseClient<Database>;

describe("Attendee", () => {
  let store: ReturnType<typeof makeStore>;

  beforeAll(() => {
    store = makeStore(supabaseClient);
  });

  describe("getAttendees", async () => {
    it("stores the fetched attendees and set the status to succeeded and error null when the request is fulfilled", async () => {
      const mockAttendees: Attendee[] = [
        {
          email: "maya.chen@example.com",
          event_id: "event-001",
          name: "Maya Chen",
          registration_id: "reg-001",
          status: "registered",
          age_range: null,
          checked_in_at: null,
          industry: null,
          location: null,
          referral_source: null,
          first_time_attendee: false,
        },
        {
          email: "noah.patel@example.com",
          event_id: "event-001",
          name: "Noah Patel",
          registration_id: "reg-002",
          status: "cancelled",
          age_range: null,
          checked_in_at: null,
          industry: null,
          location: null,
          referral_source: null,
          first_time_attendee: false,
        },
        {
          email: null,
          event_id: "event-001",
          name: "Ava Rodriguez",
          registration_id: null,
          status: "registered",
          age_range: null,
          checked_in_at: null,
          industry: null,
          location: null,
          referral_source: null,
          first_time_attendee: false,
        },
      ];

      query.select.mockReturnValueOnce(query);
      query.eq.mockResolvedValueOnce({
        data: mockAttendees,
        status: 200,
        statusText: "OK",
        error: null,
      });

      await store.dispatch(
        getAttendees({
          event_id: "event-001",
        }),
      );

      expect(store.getState().attendee.attendees).toEqual(mockAttendees);
      expect(store.getState().attendee.getAttendeesStatus).toEqual("succeeded");
      expect(store.getState().attendee.getAttendeesError).toEqual(null);
    });
    it("sets the status to failed and the error property when the request fails", async () => {
      query.select.mockReturnValueOnce(query);
      query.eq.mockResolvedValueOnce({
        data: null,
        status: 401,
        statusText: "",
        error: new AuthApiError("", 401, ""),
      });

      await store.dispatch(
        getAttendees({
          event_id: "event-001",
        }),
      );

      expect(store.getState().attendee.getAttendeesError).not.toBeNull();
      expect(store.getState().attendee.getAttendeesStatus).toBe("failed");
    });
  });

  describe("addAttendee", () => {
    it("sets the status to succeeded when the request is fulfilled ", async () => {
      query.insert.mockResolvedValueOnce({
        status: 201,
        statusText: "",
      });

      await store.dispatch(
        addAttendee({
          event_id: "event-001",
          name: "Maya Chen",
          email: "maya@example.com",
        }),
      );

      expect(store.getState().attendee.addAttendeeStatus).toBe("succeeded");
      expect(store.getState().attendee.addAttendeeError).toBeNull();
    });
    it("sets the status to failed and the error message when the request fails", async () => {
      query.insert.mockResolvedValueOnce({
        error: new AuthApiError("", 401, ""),
      });

      await store.dispatch(
        addAttendee({
          event_id: "event-001",
          name: "Maya Chen",
          email: "maya@example.com",
        }),
      );

      expect(store.getState().attendee.addAttendeeError).not.toBeNull();
      expect(store.getState().attendee.addAttendeeStatus).toBe("failed");
    });
  });

  describe("updateAttendee", () => {
    it("updates the attendee in the list when the request succeeds", async () => {
      const attendee: Attendee = {
        email: "maya@example.com",
        event_id: "event-001",
        name: "Maya Chen",
        registration_id: "reg-001",
        status: "registered",
        age_range: null,
        checked_in_at: null,
        industry: null,
        location: null,
        referral_source: null,
        first_time_attendee: false,
      };

      query.select.mockReturnValueOnce(query);
      query.eq.mockResolvedValueOnce({
        data: [attendee],
        status: 200,
        statusText: "OK",
        error: null,
      });
      await store.dispatch(getAttendees({ event_id: "event-001" }));

      query.update.mockReturnValueOnce(query);
      query.eq.mockReturnValueOnce(query).mockResolvedValueOnce({
        status: 204,
        statusText: "",
      });

      await store.dispatch(
        updateAttendee({
          registration_id: "reg-001",
          event_id: "event-001",
          status: "cancelled",
        }),
      );

      expect(store.getState().attendee.attendees[0].status).toBe("cancelled");
    });

    it("sets the status to succeeded when the attendee has been updated", async () => {
      query.update.mockReturnValueOnce(query);
      query.eq.mockReturnValueOnce(query).mockResolvedValueOnce({
        status: 204,
        statusText: "",
      });

      await store.dispatch(
        updateAttendee({
          registration_id: "reg-001",
          name: "Maya Chen",
          email: "maya@example.com",
          status: "registered",
          event_id: "event-001",
        }),
      );

      expect(store.getState().attendee.updateAttendeeStatus).toBe("succeeded");
      expect(store.getState().attendee.updateAttendeeError).toBeNull();
    });
    it("sets the status to failed with the error message when the request fails", async () => {
      query.update.mockReturnValueOnce(query);
      query.eq.mockReturnValueOnce(query).mockResolvedValueOnce({
        error: new AuthApiError("", 401, ""),
      });

      await store.dispatch(
        updateAttendee({
          registration_id: "reg-001",
          name: "Maya Chen",
          email: "maya@example.com",
        }),
      );

      expect(store.getState().attendee.updateAttendeeStatus).toBe("failed");
      expect(store.getState().attendee.updateAttendeeError).not.toBeNull();
    });
  });

  describe("getAttendeeByRegId", () => {
    it("returns an attendee with the registration id and sets the status to succeeded when the request is fulfilled", async () => {
      const mockAttendee: Attendee = {
        registration_id: "001",
        name: "Maya Chen",
        email: "maya@example.com",
        status: "registered",
        event_id: "event-001",
        age_range: null,
        checked_in_at: null,
        industry: null,
        location: null,
        referral_source: null,
        first_time_attendee: false,
      };
      query.select.mockReturnValue(query);
      query.eq.mockReturnValueOnce(query).mockReturnValueOnce(query);
      query.single.mockResolvedValueOnce({
        data: mockAttendee,
        error: null,
        status: 200,
        statusText: "OK",
      });

      const response: Attendee = await store
        .dispatch(
          getAttendeeByRegId({
            registration_id: "001",
            event_id: "event-001",
          }),
        )
        .unwrap();

      expect(response).toEqual(mockAttendee);
      expect(store.getState().attendee.getAttendeeByRegIdStatus).toBe("succeeded");
    });
    it("returns null and sets the status to failed with an error message when the request fails", async () => {
      query.select.mockReturnValue(query);
      query.eq.mockReturnValueOnce(query).mockReturnValueOnce(query);
      query.single.mockResolvedValueOnce({
        error: new AuthApiError("", 401, ""),
      });

      await expect(
        store
          .dispatch(
            getAttendeeByRegId({
              registration_id: "001",
              event_id: "event-001",
            }),
          )
          .unwrap(),
      ).rejects.toThrow();
      expect(store.getState().attendee.getAttendeeByRegIdStatus).toBe("failed");
      expect(store.getState().attendee.getAttendeeByRegIdError).not.toBeNull();
    });
  });
});
