import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  redirect: vi.fn(),
  connection: vi.fn(),
}));

vi.mock("@/utils/supabase/server", () => ({
  createClient: mocks.createClient,
}));

vi.mock("next/navigation", () => ({
  redirect: mocks.redirect,
}));

vi.mock("next/server", () => ({
  connection: mocks.connection,
}));

import EventsLayout from "./layout";

beforeEach(() => {
  vi.clearAllMocks();
  mocks.connection.mockResolvedValue(undefined);
});

describe("EventsLayout", () => {
  it("renders children for an authenticated user", async () => {
    mocks.createClient.mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } }, error: null }),
      },
    });

    const result = await EventsLayout({ children: "event content" });

    expect(result).toBe("event content");
    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("redirects unauthenticated users to login", async () => {
    mocks.createClient.mockResolvedValue({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }) },
    });

    await EventsLayout({ children: "event content" });

    expect(mocks.redirect).toHaveBeenCalledWith("/login");
  });
});
