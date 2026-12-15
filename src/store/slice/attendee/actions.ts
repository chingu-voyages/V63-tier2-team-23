import { createAsyncThunk } from "@reduxjs/toolkit";
import { type Attendee, type InsertAttendee, UpdateAttendee } from "@/store/slice/attendee/index";
import { type ThunkExtras } from "@/store";

export const getAttendees = createAsyncThunk<
  Attendee[],
  {
    event_id: Attendee["event_id"];
  },
  ThunkExtras & { rejectValue: Error }
>(
  "attendee/getAttendees",
  async ({ event_id }, { extra: { supabaseClient }, rejectWithValue, fulfillWithValue }) => {
    const response = await supabaseClient.from("attendees").select().eq("event_id", event_id);

    if (response.status == 200) {
      return fulfillWithValue(response.data!);
    } else {
      return rejectWithValue(new Error(response.error!.message));
    }
  },
);

export const addAttendee = createAsyncThunk<
  void,
  InsertAttendee,
  ThunkExtras & { rejectValue: Error }
>("attendee/addAttendee", async ({ event_id, email, name }, { extra: { supabaseClient } }) => {
  const response = await supabaseClient.from("attendees").insert({
    event_id,
    email,
    name,
  });

  if (response.status === 201) {
    return;
  } else {
    throw response.error!;
  }
});

export const updateAttendee = createAsyncThunk<
  void,
  UpdateAttendee,
  ThunkExtras & {
    rejectValue: Error;
  }
>(
  "attendee/updateAttendee",
  async ({ registration_id, event_id, ...body }, { extra: { supabaseClient } }) => {
    const response = await supabaseClient
      .from("attendees")
      .update({ ...body })
      .eq("event_id", event_id!)
      .eq("registration_id", registration_id!);

    if (response.status === 204) {
      return;
    } else {
      throw response.error!;
    }
  },
);

export const getAttendeeByRegId = createAsyncThunk<
  Attendee,
  {
    registration_id: string;
    event_id: string;
  },
  ThunkExtras & {
    rejectValue: Error;
  }
>(
  "attendee/getAttendeeByRegId",
  async ({ registration_id, event_id }, { extra: { supabaseClient } }) => {
    const response = await supabaseClient
      .from("attendees")
      .select()
      .eq("event_id", event_id)
      .eq("registration_id", registration_id)
      .single();

    if (response.status === 200) {
      return response.data! as Attendee;
    } else {
      throw response.error!;
    }
  },
);
