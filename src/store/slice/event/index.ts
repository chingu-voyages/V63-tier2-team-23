import { createSlice } from "@reduxjs/toolkit";
import { Tables, TablesInsert } from "@/types/database.types";
import { getEvents, getEventById } from "@/store/slice/event/action";

export type Event = Tables<"events">;
export type CreateEvent = TablesInsert<"events">;

type EventRequestStatus = "idle" | "loading";

type EventState = {
  list: Event[];
  currentEvent: Event | null;
  fetchCurrentEventStatus: EventRequestStatus;
  fetchEventsStatus: EventRequestStatus;
};

const initialState: EventState = {
  list: [],
  fetchEventsStatus: "idle",
  currentEvent: null,
  fetchCurrentEventStatus: "idle",
};

const eventSlice = createSlice({
  name: "events",
  initialState: initialState,
  reducers: {
    setCurrentEventStatus: (state, action) => {
      return { ...state, currentEvent: action.payload };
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
      });
  },
});

export const eventsReducer = eventSlice.reducer;
