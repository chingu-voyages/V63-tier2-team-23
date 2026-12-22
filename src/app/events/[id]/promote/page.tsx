import { createClient } from "@/utils/supabase/server";
import { formatDate, formatTime } from "@/utils/datetime";
import { getOrCreatePromo } from "@/app/actions/promo";
import PromoForm from "./form";
import { connection } from "next/server";

export const instant = false;

export default async function PromotePage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id: event_id } = await params;
  const supabase = await createClient();

  const [{ data: event, error: eventError }, promoResult] = await Promise.all([
    supabase.from("events").select("*").eq("id", event_id).single(),
    getOrCreatePromo(event_id),
  ]);

  if (eventError || !event) {
    throw eventError ?? new Error("Event not found.");
  }

  return (
    <main className="flex flex-col gap-4">
      <h2 className="text-headline text-on-surface">Promote your event</h2>
      <div className="grid gap-6 desktop:grid-cols-3">
        <PromoForm
          key={event_id}
          event_id={event_id}
          initialPromo={promoResult.data}
          initialError={promoResult.error}
        />
        <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card desktop:col-start-3 desktop:row-start-1">
          <p className="text-headline text-on-surface">Event details used</p>
          <p className="text-body text-on-surface-variant">
            {event.title} <br />
            {event.description} <br />
            <br />
            {formatDate(event.event_date)} · {formatTime(event.start_time)}–
            {formatTime(event.end_time)} <br />
            {event.event_type === "in_person" ? "In-person" : "Online"} <br />
            The Workshop, Bristol
          </p>
          {event.capacity && event.capacity > 0 && (
            <p className="text-caption text-on-surface-variant">
              Capacity · {event.capacity} people
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
