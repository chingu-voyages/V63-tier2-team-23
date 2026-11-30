import SignupPage from "@/app/signup/page";
import { waitFor, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { vi } from "vitest";
import { render as renderWithStoreProvider, createMockSupabaseClient } from "@/test/test-utils";
import { AuthApiError, type AuthUser, type AuthSession } from "@supabase/supabase-js";
import { makeStore } from "@/store";
import { signUp } from "@/store/slice/auth/actions";
import { sessionChanged } from "@/store/slice/auth";

// const push = vi.fn();
const replace = vi.fn();
const mockUser = {
  id: "11111111-1111-1111-1111-111111111111",
  aud: "authenticated",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
  email: "example@example.com",
} satisfies AuthUser;

const mockSession = {
  access_token: "test-access-token",
  refresh_token: "test-refresh-token",
  expires_in: 3600,
  token_type: "bearer",
  user: mockUser,
} satisfies AuthSession;

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

let store: ReturnType<typeof makeStore>;
let supabaseClient: ReturnType<typeof createMockSupabaseClient>;

beforeEach(() => {
  supabaseClient = createMockSupabaseClient();
  store = makeStore(supabaseClient);
  store.dispatch(sessionChanged(null));
  replace.mockClear();
});

describe("Sign Up", () => {
  it("does not render the form while checking the session", () => {
    const loadingStore = makeStore(createMockSupabaseClient());
    const { container } = renderWithStoreProvider(<SignupPage />, { store: loadingStore });

    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("button", { name: /Sign up/ })).not.toBeInTheDocument();
  });

  describe("When I am already logged in", () => {
    it("should redirect me to the Events List Page", async () => {
      store.dispatch(
        signUp.fulfilled(mockUser, "...", {
          email: mockUser.email!,
          password: "password",
        }),
      );
      renderWithStoreProvider(<SignupPage />, { store });

      await waitFor(() => expect(replace).toHaveBeenCalledExactlyOnceWith("/events"));
    });
  });

  it("should an inline error message when I sign up with an existing email", async () => {
    const credentials = {
      email: "example@example.com",
      password: "password",
    };
    vi.mocked(supabaseClient.auth.signUp).mockResolvedValue({
      data: {
        session: null,
        user: null,
      },
      error: new AuthApiError("User already exists", 400, "user_already_exists"),
    });

    renderWithStoreProvider(<SignupPage />, { store });

    const emailField = screen.getByLabelText("Email *");
    const passwordField = screen.getByLabelText("Password *");
    const confirmPasswordField = screen.getByLabelText("Confirm Password *");
    const signUpButton = screen.getByRole("button", { name: /Sign up/ });

    await userEvent.type(emailField, credentials.email);
    await userEvent.type(passwordField, credentials.password);
    await userEvent.type(confirmPasswordField, credentials.password);
    await userEvent.click(signUpButton);

    await waitFor(() => {
      const emailExists = screen.getByText(/An account with this email already exists./);
      expect(emailExists).toBeInTheDocument();
    });
  });

  describe("Validation", () => {
    it("should show an inline error message when I submit with a password that is less than 8 characters", async () => {
      renderWithStoreProvider(<SignupPage />, { store });

      const emailField = screen.getByLabelText("Email *");
      const signUpButton = screen.getByRole("button", { name: /Sign up/ });
      const passwordField = screen.getByLabelText("Password *");
      const confirmPasswordField = screen.getByLabelText("Confirm Password *");

      await userEvent.type(emailField, "example@example.com");
      await userEvent.type(passwordField, "pass");
      await userEvent.type(confirmPasswordField, "pass");
      await userEvent.click(signUpButton);

      expect(await screen.findByText("Use at least 8 characters.")).toBeInTheDocument();
    });

    it("should show an error message when I submit with password and confirm password not matching", async () => {
      renderWithStoreProvider(<SignupPage />, { store });

      const emailField = screen.getByLabelText("Email *");
      const passwordField = screen.getByLabelText("Password *");
      const confirmPasswordField = screen.getByLabelText("Confirm Password *");

      const signUpButton = screen.getByRole("button", { name: /Sign up/ });

      await userEvent.type(emailField, "example@example.com");
      await userEvent.type(passwordField, "password");
      await userEvent.type(confirmPasswordField, "random");
      await userEvent.click(signUpButton);

      await waitFor(() => {
        const confirmPasswordError = screen.getByText("Re-enter the same password.");
        expect(confirmPasswordError).toBeInTheDocument();
      });
    });

    it("should show an error if the email field is invalid", async () => {
      renderWithStoreProvider(<SignupPage />, { store });

      await userEvent.type(screen.getByLabelText("Email *"), "user@");
      await userEvent.type(screen.getByLabelText("Password *"), "validPass123");
      await userEvent.type(screen.getByLabelText("Confirm Password *"), "validPass123");
      await userEvent.click(screen.getByRole("button", { name: /Sign up/ }));

      expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    });

    it("should show an error message if I submit with an empty field", async () => {
      renderWithStoreProvider(<SignupPage />, { store });

      const signUpButton = screen.getByRole("button", { name: /Sign up/ });

      await userEvent.click(signUpButton);

      await waitFor(() => {
        const emailError = screen.getByText("Enter your email address.");
        const passwordError = screen.getByText("Enter a password of at least 8 characters.");
        const confirmPasswordError = screen.getByText("Confirm your password.");

        expect(emailError).toBeInTheDocument();
        expect(passwordError).toBeInTheDocument();
        expect(confirmPasswordError).toBeInTheDocument();
      });
    });
  });

  it("should create an account and redirect me to the events page after I successfully create an account", async () => {
    const credentials = {
      email: "example@example.com",
      password: "password",
    };
    vi.mocked(supabaseClient.auth.signUp).mockResolvedValue({
      data: {
        session: mockSession,
        user: mockUser,
      },
      error: null,
    });

    renderWithStoreProvider(<SignupPage />, { store });

    const emailField = screen.getByLabelText("Email *");
    const passwordField = screen.getByLabelText("Password *");
    const confirmPasswordField = screen.getByLabelText("Confirm Password *");
    const signUpButton = screen.getByRole("button", { name: /Sign up/ });

    await userEvent.type(emailField, credentials.email);
    await userEvent.type(passwordField, credentials.password);
    await userEvent.type(confirmPasswordField, credentials.password);
    await userEvent.click(signUpButton);

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith("/events");
    });
  });
});
