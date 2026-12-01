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
