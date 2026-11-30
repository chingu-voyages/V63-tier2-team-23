import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthApiError, AuthUser as User } from "@supabase/supabase-js";
import { type RootState } from "@/store";
import { initializeAuth, logIn, signUp, logOut } from "@/store/slice/auth/actions";

type AuthStatus = "loading" | "unauthenticated" | "authenticated";

type AuthState = {
  user: User | null;
  error: AuthApiError["code"] | null;
  status: AuthStatus;
  initialized: boolean;
};

const initialState: AuthState = {
  user: null,
  error: null,
  status: "loading",
  initialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialState,
  reducers: {
    sessionChanged(state, action: PayloadAction<User | null>) {
      state.user = action.payload;
      state.status = action.payload ? "authenticated" : "unauthenticated";
      state.error = null;
      state.initialized = true;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.status = action.payload ? "authenticated" : "unauthenticated";
        state.user = action.payload;
        state.error = null;
        state.initialized = true;
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.status = "unauthenticated";
        state.user = null;
        state.error = null;
        state.initialized = true;
      })
      .addCase(logIn.pending, (state) => {
        state.status = "loading";
        state.user = null;
        state.error = null;
      })
      .addCase(logIn.fulfilled, (state, action) => {
        state.status = "authenticated";
        state.user = action.payload;
        state.error = null;
      })
      .addCase(logIn.rejected, (state, action) => {
        state.status = "unauthenticated";
        state.user = null;
        state.error = action.payload;
      })
      .addCase(signUp.pending, (state) => {
        state.status = "loading";
        state.error = null;
        state.user = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.status = action.payload ? "authenticated" : "unauthenticated";
        state.user = action.payload;
        state.error = null;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.status = "unauthenticated";
        state.error = action.payload;
        state.user = null;
      })
      .addCase(logOut.pending, (state) => {
        state.status = "loading";
        state.user = state.user;
        state.error = state.error;
      })
      .addCase(logOut.fulfilled, (state) => {
        state.status = "unauthenticated";
        state.user = null;
        state.error = null;
      });
  },
});

export default authSlice;

const authReducer = authSlice.reducer;
const authSelector = (state: RootState) => state.auth;

export { authReducer, authSelector };
export const { sessionChanged } = authSlice.actions;
//
