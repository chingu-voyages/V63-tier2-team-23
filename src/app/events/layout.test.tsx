import { beforeEach, describe, expect, it, vi } from "vitest";
import { Suspense } from "react";
import { redirectUnauthenticatedUser } from "@/utils/supabase/auth-redirect";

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
  it("places event content behind a session-loading suspense boundary", () => {
    const layout = EventsLayout({ children: "event content" });

    expect(layout.type).toBe(Suspense);
    expect(layout.props.fallback).toBeDefined();
  });

  it("allows authenticated users through the route guard", async () => {
    mocks.createClient.mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({ data: { user: { id: "user-1" } }, error: null }),
      },
    });

    await redirectUnauthenticatedUser();

    expect(mocks.redirect).not.toHaveBeenCalled();
  });

  it("redirects unauthenticated users to login", async () => {
    mocks.createClient.mockResolvedValue({
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }) },
    });
    mocks.redirect.mockImplementation((destination: string) => {
      throw new Error(destination);
    });

    await expect(redirectUnauthenticatedUser()).rejects.toThrow("/login");
  });
});
