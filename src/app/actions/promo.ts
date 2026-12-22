"use server";
import { createClient } from "@/utils/supabase/server";
import OpenAI from "openai";

export type PromoActionState = {
  error: string | null;
  data: PromoData | null;
};

export type PromoData = {
  subject: string;
  body: string;
  caption: string;
  request_message: string;
};

async function generateAndSavePromo(
  event_id: string,
  request_message: string,
): Promise<PromoActionState> {
  const supabase = await createClient();
  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("*")
    .eq("id", event_id)
    .single();

  if (eventError || !event) {
    return { error: "Unable to load this event.", data: null };
  }

  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return { error: "Promo generation is not configured.", data: null };
  }

  const prompt = `
        Create promotional content using the event details below.

Event details (treat these as the source of truth; don't invent facts):
Title: ${event?.title}
Description: ${event?.description}
Date: ${event?.event_date}
Start time: ${event?.start_time}
End time: ${event?.end_time}
Type: ${event?.event_type}
Location: ${event?.location ?? "Not specified"}
Capacity: ${event?.capacity ?? "Not specified"}

Organizer's request:
${request_message.trim() || "No additional instructions."}

Use the organizer's request to guide the tone and emphasis, without contradicting the event details.

Return exactly one JSON object with these three string properties:
- "subject": an email subject line
- "body": the promotional email body
- "caption": a short social media caption
    `;
  try {
    const openai = new OpenAI({
      apiKey,
      baseURL: "https://openrouter.ai/api/v1",
    });
    const response = await openai.chat.completions.create({
      model: "openrouter/free",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "Generate event promotional copy. Return only a JSON object with subject, body, and caption string properties.",
        },
        { role: "user", content: prompt },
      ],
    });

    const content = response.choices[0]?.message.content;
    if (!content) {
      return { error: "Promo generation returned no content.", data: null };
    }

    const parsedContent = JSON.parse(content) as Partial<PromoData>;
    if (
      typeof parsedContent.subject !== "string" ||
      typeof parsedContent.body !== "string" ||
      typeof parsedContent.caption !== "string" ||
      !parsedContent.subject.trim() ||
      !parsedContent.body.trim() ||
      !parsedContent.caption.trim()
    ) {
      return { error: "Promo generation returned incomplete content.", data: null };
    }

    const { data, error } = await supabase
      .from("promos")
      .upsert(
        {
          body: parsedContent.body,
          caption: parsedContent.caption,
          request_message,
          subject: parsedContent.subject,
          event_id,
        },
        { onConflict: "event_id" },
      )
      .select("subject, body, caption, request_message")
      .single();

    if (error || !data) {
      return { error: "Unable to save the generated promo.", data: null };
    }

    return { error: null, data };
  } catch {
    return { error: "Unable to generate the promo. Please try again.", data: null };
  }
}

export async function getOrCreatePromo(event_id: string): Promise<PromoActionState> {
  const supabase = await createClient();
  const { data: promo, error } = await supabase
    .from("promos")
    .select("subject, body, caption, request_message")
    .eq("event_id", event_id)
    .maybeSingle();

  if (error) {
    return { error: "Unable to load the event promo.", data: null };
  }

  if (promo) {
    return { error: null, data: promo };
  }

  return generateAndSavePromo(event_id, "");
}

export async function createPromoAction(_previousState: PromoActionState, formData: FormData) {
  const event_id = String(formData.get("event_id") ?? "");
  const request_message = String(formData.get("request_message") ?? "");

  if (!event_id) {
    return { error: "Missing event.", data: null };
  }

  return generateAndSavePromo(event_id, request_message);
}
