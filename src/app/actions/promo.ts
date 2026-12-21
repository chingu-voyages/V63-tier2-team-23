"use server";
import { createClient } from "@/utils/supabase/server";
import { error } from "console";
import OpenAI from "openai";

export type PromoActionState = {
  error: "string" | null;
  data: PromoData | null;
};

type PromoData = {
  subject: string;
  body: string;
  caption: string;
  request_message: string;
};

export async function createPromoAction(_previousState: PromoActionState, formData: FormData) {
  const supabase = await createClient();

  const request_message = formData.get("request_message")! as string;
  const event_id = formData.get("event_id")! as string;

  const { data: event } = await supabase.from("events").select("*").eq("id", event_id).single();

  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error("Add OPENROUTER_API_KEY");
  }

  const openai = new OpenAI({
    apiKey,
    baseURL: "https://openrouter.ai/api/v1",
  });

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
    throw new Error("OpenRouter error");
  }

  const parsedContent = JSON.parse(content) as PromoData;
  console.log(parsedContent);

  await supabase.from("promos").upsert(
    {
      body: parsedContent.body,
      caption: parsedContent.caption,
      request_message: request_message,
      subject: parsedContent.subject,
      event_id: event_id,
    },
    {
      onConflict: "event_id",
    },
  );

  return { error: null, data: { ...parsedContent, request_message } as PromoData };
}
