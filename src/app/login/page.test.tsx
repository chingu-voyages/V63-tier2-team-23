import { screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import LoginPage from "@/app/login/page";
import { vi } from "vitest";
import { render as renderWithStoreProvider, createMockSupabaseClient } from "@/test/test-utils";
import { AuthApiError, type AuthUser } from "@supabase/supabase-js";
import { makeStore } from "@/store";
import { logIn } from "@/store/slice/auth/actions";
import { sessionChanged } from "@/store/slice/auth";
import { mockSession } from "@/store/slice/auth/auth.test";

const mockUser = {
  id: "11111111-1111-1111-1111-111111111111",
  aud: "authenticated",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
  email: "example@example.com",
} satisfies AuthUser;

const { replace } = vi.hoisted(() => ({
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn().mockReturnValue({
    replace,
  }),
}));

let store: ReturnType<typeof makeStore>;
let supabaseClient: ReturnType<typeof createMockSupabaseClient>;

beforeEach(() => {
  supabaseClient = createMockSupabaseClient();
  store = makeStore(supabaseClient);
  store.dispatch(sessionChanged(null));
  replace.mockClear();
});

describe("LoginPage", () => {
  it("does not render the form while checking the session", () => {
    const loadingStore = makeStore(createMockSupabaseClient());
    const { container } = renderWithStoreProvider(<LoginPage />, { store: loadingStore });

    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("button", { name: "Log in" })).not.toBeInTheDocument();
  });

  it("should redirect me to the events list page when I am already logged in", async () => {
    store.dispatch(
      logIn.fulfilled(mockUser, "fulfilled", {
        email: mockUser.email!,
        password: "password",
      }),
    );
    renderWithStoreProvider(<LoginPage />, { store });

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/events"));
  });

  it("should show an inline error message when I submit an empty email or password field", async () => {
    renderWithStoreProvider(<LoginPage />, { store });

    const loginButton = screen.getByRole("button", {
      name: "Log in",
    });

    await userEvent.click(loginButton);

    expect(await screen.findByText("Enter your email address.")).toBeInTheDocument();
    expect(await screen.findByText("Enter your password.")).toBeInTheDocument();
  });

  it("should show an error when I submit the form with invalid credentials", async () => {
    const credentials = {
      email: "example@example.com",
      password: "incorrect password.",
    };
    vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue({
      data: {
        session: null,
        user: null,
      },
      error: new AuthApiError("Invalid login credentials", 400, "invalid_credentials"),
    });

    renderWithStoreProvider(<LoginPage />, { store });

    const emailField = screen.getByLabelText("Email *");
    const passwordField = screen.getByLabelText("Password *");
    const loginButton = screen.getByRole("button", {
      name: "Log in",
    });

    await userEvent.type(emailField, credentials.email);
    await userEvent.type(passwordField, credentials.password);
    await userEvent.click(loginButton);

    expect(await screen.findByText("Invalid email or password.")).toBeInTheDocument();
    expect(supabaseClient.auth.signInWithPassword).toHaveBeenCalledWith(credentials);
  });

  it("should redirect me to the Events List Page when I submit with a valid credentials", async () => {
    const credentials = {
      email: "example@example.com",
      password: "password",
    };
    vi.mocked(supabaseClient.auth.signInWithPassword).mockResolvedValue({
      data: {
        session: mockSession,
        user: mockUser,
      },
      error: null,
    });

    renderWithStoreProvider(<LoginPage />, { store });

    const emailField = screen.getByLabelText("Email *");
    const passwordField = screen.getByLabelText("Password *");
    const loginButton = screen.getByRole("button", {
      name: "Log in",
    });

    await userEvent.type(emailField, credentials.email);
    await userEvent.type(passwordField, credentials.password);
    await userEvent.click(loginButton);

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/events");
    });
    expect(supabaseClient.auth.signInWithPassword).toHaveBeenCalledWith(credentials);
  });
});
