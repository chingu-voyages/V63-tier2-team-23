import { screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import LoginPage from "@/app/login/page";
import { vi } from "vitest";
import { render as renderWithStoreProvider, createMockSupabaseClient } from "@/test/test-utils";
import { makeStore } from "@/store";

const { replace } = vi.hoisted(() => ({
  replace: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: vi.fn().mockReturnValue({ replace }),
}));

const loginAction = vi.hoisted(() => vi.fn());

vi.mock("@/app/actions/auth", () => ({
  loginAction,
  logoutAction: vi.fn(),
  signupAction: vi.fn(),
}));

let store: ReturnType<typeof makeStore>;
let supabaseClient: ReturnType<typeof createMockSupabaseClient>;

beforeEach(() => {
  supabaseClient = createMockSupabaseClient();
  store = makeStore(supabaseClient);
  replace.mockClear();
  loginAction.mockReset();
  loginAction.mockResolvedValue({ error: null, message: null });
});

describe("LoginPage", () => {
  it("should show an inline error message when I submit an empty email or password field", async () => {
    renderWithStoreProvider(<LoginPage />, { store });

    await userEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByText("Enter your email address.")).toBeInTheDocument();
    expect(await screen.findByText("Enter your password.")).toBeInTheDocument();
  });
});
