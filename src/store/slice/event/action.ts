import { createAsyncThunk } from "@reduxjs/toolkit";
import { type Event } from "@/store/slice/event";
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
