import { createSlice } from "@reduxjs/toolkit";
import type { Tables } from "@/types/database.types";
import type { RootState } from "@/store";
import { nu } from "storybook/dist/chunk-CAhv0_wr";

export type Attendee = Omit<Tables<"attendees">, "created_at" | "registration_number" | "id">;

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
});

export const attendeeReducer = attendee.reducer;
export const attendeeSelector = (state: RootState) => state.attendee;
