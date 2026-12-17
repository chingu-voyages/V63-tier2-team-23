import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  redirect: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("@/utils/supabase/server", () => ({
  createClient: mocks.createClient,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

import { loginAction, logoutAction, signupAction } from "./auth";

const initialState = { error: null, message: null } as const;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("auth server actions", () => {
  it("signs in and redirects to events", async () => {
    const signInWithPassword = vi.fn().mockResolvedValue({ error: null });
    mocks.createClient.mockResolvedValue({ auth: { signInWithPassword } });

    await loginAction(initialState, new FormData());

    expect(signInWithPassword).toHaveBeenCalledWith({ email: "", password: "" });
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(mocks.redirect).toHaveBeenCalledWith("/events");
  });

  it("returns invalid credentials for login failures", async () => {
    mocks.createClient.mockResolvedValue({
      auth: { signInWithPassword: vi.fn().mockResolvedValue({ error: new Error("invalid") }) },
    });

    const result = await loginAction(initialState, new FormData());

    expect(result).toEqual({
      error: "invalid_credentials",
      message: "Invalid email or password.",
    });
  });

  it("signs up and redirects when a session is created", async () => {
    mocks.createClient.mockResolvedValue({
      auth: {
        signUp: vi.fn().mockResolvedValue({
          data: { session: { access_token: "token" } },
          error: null,
        }),
      },
    });

    await signupAction(initialState, new FormData());

    expect(mocks.redirect).toHaveBeenCalledWith("/events");
  });

  it("returns invalid credentials for unexpected login errors", async () => {
    mocks.createClient.mockResolvedValue({
      auth: { signInWithPassword: vi.fn().mockResolvedValue({ error: { code: "unexpected" } }) },
    });

    const result = await loginAction(initialState, new FormData());

    expect(result.error).toBe("invalid_credentials");
  });

  it("returns duplicate-email feedback", async () => {
    mocks.createClient.mockResolvedValue({
      auth: {
        signUp: vi.fn().mockResolvedValue({
          data: { session: null },
          error: { code: "user_already_exists" },
        }),
      },
    });

    const result = await signupAction(initialState, new FormData());

    expect(result.error).toBe("user_already_exists");
  });

  it("returns confirmation feedback when signup has no session", async () => {
    mocks.createClient.mockResolvedValue({
      auth: {
        signUp: vi.fn().mockResolvedValue({
          data: { session: null },
          error: null,
        }),
      },
    });

    const result = await signupAction(initialState, new FormData());

    expect(result.message).toBe("Check your email to confirm your account.");
  });

  it("returns unexpected signup failures", async () => {
    mocks.createClient.mockResolvedValue({
      auth: {
        signUp: vi.fn().mockResolvedValue({
          data: { session: null },
          error: { code: "unexpected" },
        }),
      },
    });

    const result = await signupAction(initialState, new FormData());

    expect(result.error).toBe("unexpected");
  });

  it("signs out and redirects home", async () => {
    const signOut = vi.fn().mockResolvedValue({ error: null });
    mocks.createClient.mockResolvedValue({ auth: { signOut } });

    await logoutAction();

    expect(signOut).toHaveBeenCalledWith({ scope: "local" });
    expect(mocks.redirect).toHaveBeenCalledWith("/");
  });
});
