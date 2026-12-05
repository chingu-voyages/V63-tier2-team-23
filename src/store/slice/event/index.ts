import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Tables, TablesInsert, TablesUpdate } from "@/types/database.types";
import {
  getEvents,
  getEventById,
  createEvent,
  updateEvent as updateEventAction,
} from "@/store/slice/event/action";
import type { RootState } from "@/store";

export type Event = Tables<"events">;
export type CreateEvent = TablesInsert<"events">;
export type UpdateEvent = TablesUpdate<"events">;

type EventRequestStatus = "idle" | "loading" | "succeeded" | "failed";

type EventState = {
  list: Event[];
  currentEvent: Event | null;
  fetchCurrentEventStatus: EventRequestStatus;
  fetchEventsStatus: EventRequestStatus;
  createEventStatus: EventRequestStatus;
  updateEventStatus: EventRequestStatus;
  deleteEventStatus: EventRequestStatus;
};

const initialState: EventState = {
  list: [],
  fetchEventsStatus: "idle",
  currentEvent: null,
  fetchCurrentEventStatus: "idle",
  createEventStatus: "idle",
  updateEventStatus: "idle",
  deleteEventStatus: "idle",
};

const eventSlice = createSlice({
  name: "events",
  initialState: initialState,
  reducers: {
    clearCurrentEvent: (state) => {
      return { ...state, fetchCurrentEventStatus: "idle", currentEvent: null };
    },
    setCurrentEventStatus: (state, action) => {
      return { ...state, currentEvent: action.payload };
    },
    addEvent: (state, action: PayloadAction<Event>) => {
      return { ...state, list: [...state.list, action.payload] };
    },
    addEvents: (state, action: PayloadAction<Event[]>) => {
      return { ...state, list: action.payload };
    },
    updateEvent: (state, action: PayloadAction<Event>) => {
      const updatedList: Event[] = state.list.map((event: Event) => {
        if (event.id === action.payload.id) {
          return action.payload;
        }
        return event;
      });
      return { ...state, list: updatedList };
    },
    removeEvent: (state, action: PayloadAction<string>) => ({
      ...state,
      list: state.list.filter((event) => event.id !== action.payload),
    }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(getEvents.pending, (state) => {
        state.fetchEventsStatus = "loading";
      })
      .addCase(getEvents.fulfilled, (state, action) => {
        state.list = action.payload;
        state.fetchEventsStatus = "idle";
      })
      .addCase(getEvents.rejected, (state) => {
        state.fetchEventsStatus = "failed";
      })
      .addCase(getEventById.fulfilled, (state, action) => {
        state.currentEvent = action.payload;
        state.fetchCurrentEventStatus = "succeeded";
      })
      .addCase(getEventById.rejected, (state) => {
        state.fetchCurrentEventStatus = "failed";
        state.currentEvent = null;
      })
      .addCase(getEventById.pending, (state) => {
        state.fetchCurrentEventStatus = "loading";
        state.currentEvent = null;
      })
      .addCase(createEvent.pending, (state) => {
        state.createEventStatus = "loading";
      })
      .addCase(createEvent.rejected, (state) => {
        state.createEventStatus = "idle";
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.createEventStatus = "idle";
        state.list = [...state.list, action.payload];
        state.currentEvent = action.payload;
      })
      .addCase(updateEventAction.pending, (state) => {
        state.updateEventStatus = "loading";
      })
      .addCase(updateEventAction.rejected, (state) => {
        state.updateEventStatus = "idle";
      })
      .addCase(updateEventAction.fulfilled, (state) => {
        state.updateEventStatus = "idle";
      });
  },
});

export const eventsReducer = eventSlice.reducer;
export const eventsSelector = (state: RootState) => state.events;

export const { addEvent, addEvents, updateEvent, removeEvent, clearCurrentEvent } =
  eventSlice.actions;
