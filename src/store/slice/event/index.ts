import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { Tables, TablesInsert, TablesUpdate } from "@/types/database.types";
import { getEvents, getEventById, createEvent } from "@/store/slice/event/action";

export type Event = Tables<"events">;
export type CreateEvent = TablesInsert<"events">;
export type UpdateEvent = TablesUpdate<"events">;

type EventRequestStatus = "idle" | "loading";

type EventState = {
  list: Event[];
  currentEvent: Event | null;
  fetchCurrentEventStatus: EventRequestStatus;
  fetchEventsStatus: EventRequestStatus;
  createEventStatus: EventRequestStatus;
};

const initialState: EventState = {
  list: [],
  fetchEventsStatus: "idle",
  currentEvent: null,
  fetchCurrentEventStatus: "idle",
  createEventStatus: "idle",
};

const eventSlice = createSlice({
  name: "events",
  initialState: initialState,
  reducers: {
    setCurrentEventStatus: (state, action) => {
      return { ...state, currentEvent: action.payload };
    },
    addEvent: (state, action: PayloadAction<Event>) => {
      return { ...state, list: [...state.list, action.payload] };
    },
    addEvents: (state, action: PayloadAction<Event[]>) => {
      return { ...state, list: action.payload };
    },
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
        state.fetchEventsStatus = "idle";
      })
      .addCase(getEventById.fulfilled, (state, action) => {
        state.currentEvent = action.payload;
        state.fetchCurrentEventStatus = "idle";
      })
      .addCase(getEventById.rejected, (state) => {
        state.fetchCurrentEventStatus = "idle";
        state.currentEvent = null;
      })
      .addCase(createEvent.pending, (state) => {
        state.createEventStatus = "loading";
      })
      .addCase(createEvent.rejected, (state) => {
        state.createEventStatus = "idle";
      })
      .addCase(createEvent.fulfilled, (state) => {
        state.createEventStatus = "idle";
      });
  },
});

export const eventsReducer = eventSlice.reducer;
export const { addEvent, addEvents } = eventSlice.actions;
