import SignupPage from "@/app/signup/page";
import { waitFor, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { vi } from "vitest";
import { render as renderWithStoreProvider, createMockSupabaseClient } from "@/test/test-utils";
import { makeStore } from "@/store";

const replace = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
}));

const signupAction = vi.hoisted(() => vi.fn());

vi.mock("@/app/actions/auth", () => ({
  signupAction,
  loginAction: vi.fn(),
  logoutAction: vi.fn(),
}));

let store: ReturnType<typeof makeStore>;
let supabaseClient: ReturnType<typeof createMockSupabaseClient>;

beforeEach(() => {
  supabaseClient = createMockSupabaseClient();
  store = makeStore(supabaseClient);
  replace.mockClear();
  signupAction.mockReset();
  signupAction.mockResolvedValue({ error: null, message: null });
});

describe("Sign Up", () => {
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
});
