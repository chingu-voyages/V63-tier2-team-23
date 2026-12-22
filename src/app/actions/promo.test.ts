import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  generate: vi.fn(),
}));

vi.mock("@/utils/supabase/server", () => ({
  createClient: mocks.createClient,
}));

vi.mock("openai", () => ({
  default: class MockOpenAI {
    chat = { completions: { create: mocks.generate } };
  },
}));

import { getOrCreatePromo } from "./promo";

const existingPromo = {
  subject: "Existing subject",
  body: "Existing body",
  caption: "Existing caption",
  request_message: "Existing request",
};

function mockSupabase({
  existing,
  saved = existingPromo,
  saveError = null,
}: {
  existing: typeof existingPromo | null;
  saved?: typeof existingPromo | null;
  saveError?: { message: string } | null;
}) {
  let promoLookupCount = 0;
  const upsert = vi.fn();
  const supabase = {
    from: vi.fn((table: string) => {
      if (table === "events") {
        return {
          select: () => ({
            eq: () => ({
              single: async () => ({ data: { id: "event-1", title: "Demo event" }, error: null }),
            }),
          }),
        };
      }

      if (promoLookupCount++ === 0) {
        return {
          select: () => ({
            eq: () => ({ maybeSingle: async () => ({ data: existing, error: null }) }),
          }),
        };
      }

      return {
        upsert: (...args: unknown[]) => {
          upsert(...args);
          return {
            select: () => ({ single: async () => ({ data: saved, error: saveError }) }),
          };
        },
      };
    }),
  };

  return { supabase, upsert };
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("OPENROUTER_API_KEY", "test-key");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("getOrCreatePromo", () => {
  it("returns an existing promo without generating new content", async () => {
    const { supabase } = mockSupabase({ existing: existingPromo });
    mocks.createClient.mockResolvedValue(supabase);

    const result = await getOrCreatePromo("event-1");

    expect(result).toEqual({ error: null, data: existingPromo });
    expect(mocks.generate).not.toHaveBeenCalled();
  });

  it("generates, saves, and returns a promo when none exists", async () => {
    const generated = {
      subject: "Generated subject",
      body: "Generated body",
      caption: "Generated caption",
    };
    const saved = { ...generated, request_message: "" };
    const { supabase, upsert } = mockSupabase({ existing: null, saved });
    mocks.createClient.mockResolvedValue(supabase);
    mocks.generate.mockResolvedValue({
      choices: [{ message: { content: JSON.stringify(generated) } }],
    });

    const result = await getOrCreatePromo("event-1");

    expect(upsert).toHaveBeenCalledWith(
      { ...generated, request_message: "", event_id: "event-1" },
      { onConflict: "event_id" },
    );
    expect(result).toEqual({ error: null, data: saved });
  });

  it("returns an error instead of displaying a promo that failed to save", async () => {
    const generated = {
      subject: "Generated subject",
      body: "Generated body",
      caption: "Generated caption",
    };
    const { supabase } = mockSupabase({
      existing: null,
      saved: null,
      saveError: { message: "database unavailable" },
    });
    mocks.createClient.mockResolvedValue(supabase);
    mocks.generate.mockResolvedValue({
      choices: [{ message: { content: JSON.stringify(generated) } }],
    });

    const result = await getOrCreatePromo("event-1");

    expect(result).toEqual({ error: "Unable to save the generated promo.", data: null });
  });
});
