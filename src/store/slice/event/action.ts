import { createAsyncThunk } from "@reduxjs/toolkit";
import { type Event, type CreateEvent, addEvent } from "@/store/slice/event";
import { type ThunkExtras } from "@/store";

export const getEvents = createAsyncThunk<Event[], void, ThunkExtras>(
  "events/getEvents",
  async (_, { extra: { supabaseClient }, fulfillWithValue, rejectWithValue }) => {
    const response = await supabaseClient.from("events").select();

    if (response.status !== 200) {
      return rejectWithValue([]);
    }

    return fulfillWithValue(response.data!);
  },
);

export const getEventById = createAsyncThunk<Event, { id: string }, ThunkExtras>(
  "events/getEventById",
  async ({ id }, { extra: { supabaseClient }, fulfillWithValue, rejectWithValue }) => {
    const response = await supabaseClient.from("events").select("*").eq("id", id).single();

    if (response.status !== 200) {
      return rejectWithValue(null);
    }
    return fulfillWithValue(response.data!);
  },
);

export const createEvent = createAsyncThunk<null, CreateEvent, ThunkExtras>(
  "events/createEvent",
  async (
    event: CreateEvent,
    { extra: { supabaseClient }, dispatch, fulfillWithValue, rejectWithValue },
  ) => {
    const response = await supabaseClient.from("events").insert(event).select("*").single();

    if (response.status === 200) {
      dispatch(addEvent(event as Event));
      return fulfillWithValue(null);
    }
    return rejectWithValue(null);
  },
);
