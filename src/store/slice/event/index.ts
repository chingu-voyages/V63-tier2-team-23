import { createSlice } from "@reduxjs/toolkit";
import { Tables } from "@/types/database.types";
import { getEvents } from "@/store/slice/event/action";

export type Event = Tables<"events">;
type EventRequestStatus = "idle" | "loading";

type EventState = {
  list: Event[];
  fetchEventsStatus: EventRequestStatus;
};

const initialState: EventState = {
  list: [],
  fetchEventsStatus: "idle",
};

const eventSlice = createSlice({
  name: "events",
  initialState: initialState,
  reducers: {},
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
      });
  },
});

export const eventsReducer = eventSlice.reducer;
