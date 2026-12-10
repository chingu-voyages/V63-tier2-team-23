import { createAsyncThunk } from "@reduxjs/toolkit";
import { type Attendee } from "@/store/slice/attendee/index";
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
