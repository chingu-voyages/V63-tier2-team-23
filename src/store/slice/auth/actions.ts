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

export const signUp = createAsyncThunk<User | null, Credentials, AuthThunkExtra>(
  "auth/signup",
  async ({ email, password }, { extra: { supabaseClient }, fulfillWithValue, rejectWithValue }) => {
    const response: AuthResponse = await supabaseClient.auth.signUp({ email, password });
    if (response.error) {
      return rejectWithValue(response.error.code);
    }

    return fulfillWithValue(response.data.session ? response.data.user : null);
  },
);

export const initializeAuth = createAsyncThunk<User | null, void, AuthThunkExtra>(
  "auth/initialize",
  async (_, { extra: { supabaseClient }, fulfillWithValue, rejectWithValue }) => {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error != null) {
      return rejectWithValue(error.code);
    }

    return fulfillWithValue(data.session?.user ?? null);
  },
);

export const logOut = createAsyncThunk<void, void, AuthThunkExtra>(
  "auth/logout",
  async (_, { extra: { supabaseClient } }) => {
    await supabaseClient.auth.signOut({ scope: "local" });
  },
);
