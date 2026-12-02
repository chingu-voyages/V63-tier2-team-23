import { createAsyncThunk } from "@reduxjs/toolkit";
import {
  type Event,
  type CreateEvent,
  UpdateEvent,
  addEvent,
  updateEvent as updateEventInState,
  removeEvent,
} from "@/store/slice/event";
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

export const updateEvent = createAsyncThunk<null, UpdateEvent, ThunkExtras>(
  "events/updateEvent",
  async (
    { id, ...updateChanges },
    { extra: { supabaseClient }, dispatch, fulfillWithValue, rejectWithValue },
  ) => {
    const response = await supabaseClient
      .from("events")
      .update(updateChanges)
      .eq("id", id as string)
      .select("*")
      .single();

    if (response.status === 200) {
      dispatch(updateEventInState(response.data!));
      return fulfillWithValue(null);
    }
    return rejectWithValue(null);
  },
);

export const deleteEvent = createAsyncThunk<null, { id: string }, ThunkExtras>(
  "events/deleteEvent",
  async ({ id }, { extra: { supabaseClient }, dispatch, fulfillWithValue, rejectWithValue }) => {
    const response = await supabaseClient.from("events").delete().eq("id", id);

    if (response.status === 204) {
      dispatch(removeEvent(id));
      return fulfillWithValue(null);
    }
    return rejectWithValue(null);
  },
);
