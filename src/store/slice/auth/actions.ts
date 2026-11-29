import { createAsyncThunk } from "@reduxjs/toolkit";
import type { ThunkExtras } from "@/store";
import type { AuthUser as User, AuthApiError, AuthResponse } from "@supabase/supabase-js";

type Credentials = {
  email: string;
  password: string;
};

type AuthThunkExtra = ThunkExtras & {
  rejectValue: AuthApiError["code"];
};

export const logIn = createAsyncThunk<User, Credentials, AuthThunkExtra>(
  "auth/login",
  async ({ email, password }, { extra: { supabaseClient }, fulfillWithValue, rejectWithValue }) => {
    const response = await supabaseClient.auth.signInWithPassword({ email, password });

    if (response.error) {
      return rejectWithValue(response.error.code);
    }

    return fulfillWithValue(response.data.user);
  },
);

export const signUp = createAsyncThunk<User, Credentials, AuthThunkExtra>(
  "auth/signup",
  async ({ email, password }, { extra: { supabaseClient }, fulfillWithValue, rejectWithValue }) => {
    console.log("Signing Up");
    const response: AuthResponse = await supabaseClient.auth.signUp({ email, password });
    console.log(response);
    if (response.error) {
      return rejectWithValue(response.error.code);
    }

    return fulfillWithValue(response.data.user!);
  },
);

export const logOut = createAsyncThunk<void, void, AuthThunkExtra>(
  "auth/logout",
  async (_, { extra: { supabaseClient } }) => {
    await supabaseClient.auth.signOut({ scope: "local" });
  },
);
