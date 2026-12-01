import { createSlice } from "@reduxjs/toolkit";
import { Tables } from "@/types/database.types";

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
});

export const eventsReducer = eventSlice.reducer;
