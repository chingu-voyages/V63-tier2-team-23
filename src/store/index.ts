import { configureStore, combineReducers } from "@reduxjs/toolkit";
import { type SupabaseClient } from "@supabase/supabase-js";
import { Database } from "@/types/database.types";

import { authReducer } from "@/store/slice/auth";
import { eventsReducer } from "@/store/slice/event";
import { attendeeReducer } from "@/store/slice/attendee";

const rootReducer = combineReducers({
  auth: authReducer,
  events: eventsReducer,
  attendee: attendeeReducer,
});

export type ThunkExtras = {
  extra: {
    supabaseClient: SupabaseClient<Database>;
  };
};

export const makeStore = (supabaseClient: SupabaseClient) =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: {
            supabaseClient,
          },
        },
      }),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
