import { type SupabaseClient } from "@supabase/supabase-js";
import { makeStore } from "@/store";
import { Database } from "@/types/database.types";
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
} from "@/store/slice/event/action";
import { Event, CreateEvent, UpdateEvent, addEvents } from "@/store/slice/event";

import { vi } from "vitest";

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

const mockEvents: Event[] = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    user_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    title: "Community Garden Workshop",
    description: "Learn the basics of planting and caring for a community garden.",
    event_date: "2027-04-10",
    start_time: "10:00:00",
    end_time: "12:00:00",
    event_type: "in_person",
    location: "Riverside Community Garden",
    meeting_link: null,
    capacity: 25,
    created_at: "2026-12-01T10:00:00Z",
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    user_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    title: "Remote Product Design Meetup",
    description: "Share design ideas and get feedback from other makers.",
    event_date: "2027-04-15",
    start_time: "18:30:00",
    end_time: "20:00:00",
    event_type: "online",
    location: null,
    meeting_link: "https://example.com/meetup",
    capacity: 50,
    created_at: "2026-12-01T10:05:00Z",
  },
  {
    id: "33333333-3333-4333-8333-333333333333",
    user_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    title: "Spring Book Swap",
    description: "Bring a book to exchange and meet fellow readers.",
    event_date: "2027-04-20",
    start_time: "14:00:00",
    end_time: "16:00:00",
    event_type: "in_person",
    location: "Maple Street Library",
    meeting_link: null,
    capacity: 30,
    created_at: "2026-12-01T10:10:00Z",
  },
];
describe("Event Slice", () => {
  let store: ReturnType<typeof makeStore>;

  beforeAll(() => {
    store = makeStore(supabaseClient);
  });

  describe("getEvents", () => {
    it("should load the events into the store", async () => {
      query.select.mockReturnValueOnce(
        Promise.resolve({
          data: mockEvents,
          status: 200,
          statusText: "OK",
        }),
      );

      await store.dispatch(getEvents());

      expect(supabaseClient.from).toHaveBeenCalledWith("events");
      expect(store.getState().events.list).toEqual(mockEvents);
    });
  });

  describe("getEventById", async () => {
    it("should load the event with the requested id", async () => {
      query.select.mockReturnValueOnce(query);
      query.eq.mockReturnValueOnce(query);
      query.single.mockReturnValueOnce(
        Promise.resolve({
          data: mockEvents[0],
          status: 200,
          statusText: "OK",
        }),
      );

      await store.dispatch(getEventById({ id: mockEvents[0].id }));

      expect(supabaseClient.from).toHaveBeenCalledWith("events");
      expect(query.select).toHaveBeenCalledWith("*");
      expect(query.eq).toHaveBeenCalledWith("id", mockEvents[0].id);
      expect(query.single).toHaveBeenCalled();
      expect(store.getState().events.currentEvent).toEqual(mockEvents[0]);
    });
  });

  describe("createEvent", async () => {
    it("should create a new event and add it to the events list ", async () => {
      const event: Event = {
        id: "44444444-4444-4444-8444-444444444444",
        user_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        title: "Youth Coding Night",
        description: "An evening of beginner-friendly coding activities.",
        event_date: "2027-05-01",
        start_time: "17:00:00",
        end_time: "19:00:00",
        event_type: "online",
        location: null,
        meeting_link: "https://example.com/youth-coding",
        capacity: 40,
        created_at: "2026-12-02T12:00:00Z",
      };
      query.insert.mockReturnValueOnce(query);
      query.select.mockReturnValueOnce(query);
      query.single.mockReturnValueOnce(
        Promise.resolve({
          data: event,
          status: 200,
          statusText: "OK",
        }),
      );

      await store.dispatch(createEvent({ ...event }));
      expect(store.getState().events.list).toContainEqual(event);
    });
  });

  describe("updateEvent", async () => {
    it("should update the fields of an existing event with the new fields", async () => {
      query.update.mockReturnValueOnce(query);
      query.eq.mockReturnValueOnce(query);
      query.select.mockReturnValueOnce(query);
      query.single.mockReturnValueOnce(
        Promise.resolve({
          data: {
            id: "11111111-1111-4111-8111-111111111111",
            user_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            title: "Urban Gardening 101",
            description:
              "Discover practical tips for choosing plants, preparing soil, and caring for a thriving community garden.",
            event_date: "2027-04-10",
            start_time: "10:00:00",
            end_time: "12:00:00",
            event_type: "in_person",
            location: "Riverside Community Garden",
            meeting_link: null,
            capacity: 25,
            created_at: "2026-12-01T10:00:00Z",
          },
          status: 200,
          statusText: "OK",
        }),
      );

      await store.dispatch(addEvents(mockEvents));

      await store.dispatch(
        updateEvent({
          id: mockEvents[0].id,
          title: "Urban Gardening 101",
          description:
            "Discover practical tips for choosing plants, preparing soil, and caring for a thriving community garden.",
        } as UpdateEvent),
      );

      const updatedEvent = store
        .getState()
        .events.list.find((event) => event.id === mockEvents[0].id);

      expect(updatedEvent).toMatchObject({
        title: "Urban Gardening 101",
        description:
          "Discover practical tips for choosing plants, preparing soil, and caring for a thriving community garden.",
      });
    });
  });

  describe("deleteEvent", async () => {
    it("should delete an event by id from the store", async () => {
      query.delete.mockReturnValueOnce(query);
      query.eq.mockReturnValueOnce(
        Promise.resolve({
          status: 204,
          statusText: "",
        }),
      );

      await store.dispatch(addEvents(mockEvents));

      await store.dispatch(deleteEvent({ id: mockEvents[0].id }));

      expect(store.getState().events.list).not.toContainEqual(mockEvents[0]);
    });
  });
});
