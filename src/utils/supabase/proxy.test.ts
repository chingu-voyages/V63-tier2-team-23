import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createServerClient: vi.fn(),
  next: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: mocks.createServerClient,
}));

vi.mock("next/server", () => ({
  NextResponse: {
    next: mocks.next,
    redirect: mocks.redirect,
  },
}));

import { updateSession } from "./proxy";

function createRequest(pathname: string) {
  const clone = vi.fn().mockReturnValue({ pathname: "" });
  const nextUrl = { pathname, clone };

  return {
    nextUrl,
    url: `http://localhost${pathname}`,
    cookies: {
      getAll: vi.fn().mockReturnValue([]),
      set: vi.fn(),
    },
  } as never;
}

beforeEach(() => {
  vi.clearAllMocks();
  const response = { cookies: { set: vi.fn() } };
  mocks.next.mockReturnValue(response);
  mocks.redirect.mockImplementation((url) => ({ redirectUrl: url }));
});

describe("updateSession", () => {
  it("redirects unauthenticated users away from events", async () => {
    mocks.createServerClient.mockReturnValue({
      auth: { getClaims: vi.fn().mockResolvedValue({ data: null }) },
    });

    const result = await updateSession(createRequest("/events"));

    expect(mocks.redirect).toHaveBeenCalled();
    expect(result).toHaveProperty("redirectUrl");
  });

  it("redirects authenticated users away from login", async () => {
    mocks.createServerClient.mockReturnValue({
      auth: { getClaims: vi.fn().mockResolvedValue({ data: { claims: { sub: "user-1" } } }) },
    });

    const result = await updateSession(createRequest("/login"));

    expect(mocks.redirect).toHaveBeenCalled();
    expect(result).toHaveProperty("redirectUrl");
  });

  it("allows authenticated users to remain on events", async () => {
    mocks.createServerClient.mockReturnValue({
      auth: { getClaims: vi.fn().mockResolvedValue({ data: { claims: { sub: "user-1" } } }) },
    });

    const result = await updateSession(createRequest("/events"));

    expect(mocks.redirect).not.toHaveBeenCalled();
    expect(result).toHaveProperty("cookies");
  });
});
