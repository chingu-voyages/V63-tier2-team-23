import { createSlice } from "@reduxjs/toolkit";
import type { Tables, TablesInsert } from "@/types/database.types";
import type { RootState } from "@/store";
import { getAttendees, addAttendee } from "@/store/slice/attendee/actions";

export type Attendee = Omit<Tables<"attendees">, "created_at" | "registration_number" | "id">;

export type InsertAttendee = Pick<TablesInsert<"attendees">, "event_id" | "email" | "name">;

type RequestStatus = "idle" | "loading" | "succeeded" | "failed";

type AttendeeState = {
  attendees: Attendee[];
  addAttendeeStatus: RequestStatus;
  addAttendeeError: Error | null;
  updateAttendeeStatus: RequestStatus;
  updateAttendeeError: Error | null;
  getAttendeeByRegIdStatus: RequestStatus;
  getAttendeeByRegIdError: Error | null;
  getAttendeesStatus: RequestStatus;
  getAttendeesError: Error | null;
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
      })
      .addCase(getAttendees.fulfilled, (state, action) => {
        state.attendees = action.payload;
        state.getAttendeesStatus = "succeeded";
      })
      .addCase(getAttendees.rejected, (state, action) => {
        state.getAttendeesStatus = "failed";
        state.getAttendeesError = action.payload!;
      })
      .addCase(addAttendee.pending, (state) => {
        state.addAttendeeStatus = "loading";
      })
      .addCase(addAttendee.fulfilled, (state) => {
        state.addAttendeeStatus = "succeeded";
      })
      .addCase(addAttendee.rejected, (state, action) => {
        state.addAttendeeStatus = "failed";
        state.addAttendeeError = action.payload!;
      }),
});

export const attendeeReducer = attendee.reducer;
export const attendeeSelector = (state: RootState) => state.attendee;
