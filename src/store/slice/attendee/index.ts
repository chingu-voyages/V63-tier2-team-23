import { createSlice } from "@reduxjs/toolkit";
import type { Tables, TablesInsert, TablesUpdate } from "@/types/database.types";
import type { RootState } from "@/store";
import {
  getAttendees,
  addAttendee,
  updateAttendee,
  getAttendeeByRegId,
  type AttendeeAsyncError,
} from "@/store/slice/attendee/actions";

export type Attendee = Pick<
  Tables<"attendees">,
  | "registration_id"
  | "name"
  | "email"
  | "status"
  | "event_id"
  | "age_range"
  | "checked_in_at"
  | "industry"
  | "location"
  | "referral_source"
> & {
  first_time_attendee?: boolean | null;
};

export type InsertAttendee = Pick<
  TablesInsert<"attendees">,
  | "event_id"
  | "email"
  | "name"
  | "age_range"
  | "checked_in_at"
  | "industry"
  | "location"
  | "referral_source"
  | "status"
> & {
  first_time_attendee?: boolean | null;
};

export type UpdateAttendee = Pick<
  TablesUpdate<"attendees">,
  | "name"
  | "email"
  | "event_id"
  | "status"
  | "location"
  | "age_range"
  | "checked_in_at"
  | "industry"
  | "referral_source"
> & {
  registration_id: string;
  first_time_attendee?: boolean | null;
};

type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

type AttendeeState = {
  attendees: Attendee[];
  addAttendeeStatus: RequestStatus;
  addAttendeeError: AttendeeAsyncError | null;
  updateAttendeeStatus: RequestStatus;
  updateAttendeeError: AttendeeAsyncError | null;
  getAttendeeByRegIdStatus: RequestStatus;
  getAttendeeByRegIdError: AttendeeAsyncError | null;
  getAttendeesStatus: RequestStatus;
  getAttendeesError: AttendeeAsyncError | null;
};

const initialState: AttendeeState = {
  attendees: [],
  addAttendeeStatus: "idle",
  addAttendeeError: null,
  updateAttendeeStatus: "idle",
  updateAttendeeError: null,
  getAttendeeByRegIdStatus: "idle",
  getAttendeeByRegIdError: null,
  getAttendeesStatus: "idle",
  getAttendeesError: null,
};

const attendee = createSlice({
  name: "attendee",
  initialState,
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(getAttendees.pending, (state) => {
        state.getAttendeesStatus = "loading";
        state.getAttendeesError = null;
      })
      .addCase(getAttendees.fulfilled, (state, action) => {
        state.attendees = action.payload;
        state.getAttendeesStatus = "succeeded";
        state.getAttendeesError = null;
      })
      .addCase(getAttendees.rejected, (state, action) => {
        state.getAttendeesStatus = "failed";
        state.getAttendeesError = action.payload!;
      })
      .addCase(addAttendee.pending, (state) => {
        state.addAttendeeStatus = "loading";
        state.addAttendeeError = null;
      })
      .addCase(addAttendee.fulfilled, (state) => {
        state.addAttendeeStatus = "succeeded";
        state.addAttendeeError = null;
      })
      .addCase(addAttendee.rejected, (state, action) => {
        state.addAttendeeStatus = "failed";
        state.addAttendeeError = action.payload!;
      })
      .addCase(updateAttendee.pending, (state) => {
        state.updateAttendeeStatus = "loading";
        state.updateAttendeeError = null;
      })
      .addCase(updateAttendee.fulfilled, (state, action) => {
        state.updateAttendeeStatus = "succeeded";
        state.updateAttendeeError = null;
        const { registration_id, event_id, ...updates } = action.meta.arg;
        const attendee = state.attendees.find(
          (item) => item.registration_id === registration_id && item.event_id === event_id,
        );

        if (attendee) {
          Object.assign(attendee, updates);
        }
      })
      .addCase(updateAttendee.rejected, (state, action) => {
        state.updateAttendeeStatus = "failed";
        state.updateAttendeeError = action.payload!;
      })
      .addCase(getAttendeeByRegId.pending, (state) => {
        state.getAttendeeByRegIdStatus = "loading";
        state.getAttendeeByRegIdError = null;
      })
      .addCase(getAttendeeByRegId.fulfilled, (state) => {
        state.getAttendeeByRegIdStatus = "succeeded";
        state.getAttendeeByRegIdError = null;
      })
      .addCase(getAttendeeByRegId.rejected, (state, action) => {
        state.getAttendeeByRegIdStatus = "failed";
        state.getAttendeeByRegIdError = action.payload!;
      }),
});

export const attendeeReducer = attendee.reducer;
export const attendeeSelector = (state: RootState) => state.attendee;
