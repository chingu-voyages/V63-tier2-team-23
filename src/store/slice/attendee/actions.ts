import { createAsyncThunk } from "@reduxjs/toolkit";
import { type Attendee, type InsertAttendee, UpdateAttendee } from "@/store/slice/attendee/index";
import { type ThunkExtras } from "@/store";

export type AttendeeAsyncError = {
  message: string;
};

export const getAttendees = createAsyncThunk<
  Attendee[],
  {
    event_id: Attendee["event_id"];
  },
  ThunkExtras & { rejectValue: AttendeeAsyncError }
>(
  "attendee/getAttendees",
  async ({ event_id }, { extra: { supabaseClient }, rejectWithValue, fulfillWithValue }) => {
    const response = await supabaseClient.from("attendees").select().eq("event_id", event_id);

    if (response.status == 200) {
      return fulfillWithValue(response.data!);
    } else {
      return rejectWithValue({ message: response.error!.message });
    }
  },
);

export const addAttendee = createAsyncThunk<
  void,
  InsertAttendee,
  ThunkExtras & { rejectValue: AttendeeAsyncError }
>(
  "attendee/addAttendee",
  async (attendeePayload, { extra: { supabaseClient }, rejectWithValue }) => {
    const response = await supabaseClient.from("attendees").insert(attendeePayload);

    if (response.status === 201) {
      return;
    } else {
      return rejectWithValue({ message: response.error!.message });
    }
  },
);

export const addAttendeesBulk = createAsyncThunk<
  void,
  { event_id: string; attendees: Omit<InsertAttendee, "event_id">[] },
  ThunkExtras & { rejectValue: AttendeeAsyncError }
>(
  "attendee/addAttendeesBulk",
  async ({ event_id, attendees }, { extra: { supabaseClient }, rejectWithValue }) => {
    const response = await supabaseClient
      .from("attendees")
      .insert(attendees.map((attendee) => ({ ...attendee, event_id })));

    if (response.status === 201) {
      return;
    }

    return rejectWithValue({
      message: response.error?.message ?? "Failed to import attendees.",
    });
  },
);

export const updateAttendee = createAsyncThunk<
  void,
  UpdateAttendee,
  ThunkExtras & {
    rejectValue: AttendeeAsyncError;
  }
>(
  "attendee/updateAttendee",
  async (
    { registration_id, event_id, ...body },
    { extra: { supabaseClient }, rejectWithValue },
  ) => {
    const response = await supabaseClient
      .from("attendees")
      .update({ ...body })
      .eq("event_id", event_id!)
      .eq("registration_id", registration_id!);

    if (!response.error && response.status >= 200 && response.status < 300) {
      return;
    }

    return rejectWithValue({
      message: response.error?.message ?? "Failed to update the attendee registration.",
    });
  },
);

export const getAttendeeByRegId = createAsyncThunk<
  Attendee,
  {
    registration_id: string;
    event_id: string;
  },
  ThunkExtras & {
    rejectValue: AttendeeAsyncError;
  }
>(
  "attendee/getAttendeeByRegId",
  async ({ registration_id, event_id }, { extra: { supabaseClient }, rejectWithValue }) => {
    const response = await supabaseClient
      .from("attendees")
      .select()
      .eq("event_id", event_id)
      .eq("registration_id", registration_id)
      .single();

    if (response.status === 200) {
      return response.data! as Attendee;
    } else {
      return rejectWithValue({ message: response.error!.message });
    }
  },
);
