"use client";
import { useActionState, useState } from "react";
import { createPromoAction, type PromoActionState, type PromoData } from "@/app/actions/promo";

const initialPromoState: PromoActionState = {
  error: null,
  data: null,
};

export default function PromoForm({
  event_id,
  initialPromo,
  initialError,
}: {
  event_id: string;
  initialPromo: PromoData | null;
  initialError: string | null;
}) {
  const [state, formAction, isPending] = useActionState(createPromoAction, initialPromoState);
  const [requestMessage, setRequestMessage] = useState(initialPromo?.request_message ?? "");
  const [copiedField, setCopiedField] = useState<"subject" | "body" | "caption" | null>(null);

  const promo = state.data ?? initialPromo;
  const error = state.data ? state.error : (state.error ?? initialError);

  async function copyPromoContent(field: "subject" | "body" | "caption", content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedField(field);
    } catch {
      setCopiedField(null);
    }
  }

  const buttonLabel = isPending ? "Generating..." : promo ? "Generate again" : "Generate";
  return (
    <>
      {error && (
        <p role="alert" className="text-body text-error">
          {error}
        </p>
      )}
      <form className="flex flex-col gap-6 rounded-medium border border-outline-variant bg-surface p-6 desktop:col-span-2">
        <div className="flex flex-col gap-2">
          <p className="text-label text-on-surface">What would you like to say?</p>
          <textarea
            name="request_message"
            value={requestMessage}
            onChange={(e) => setRequestMessage(e.target.value)}
            className="h-26 resize-none rounded-small border border-outline p-3 text-body text-on-surface placeholder:text-body placeholder:text-on-surface-variant"
            placeholder="Describe the tone and audience..."
          />
          <p className="text-caption text-on-surface-variant">
            AI uses the event details shown here.
          </p>
          <input name="event_id" value={event_id} type="hidden" />
        </div>
        <button
          formAction={formAction}
          type="submit"
          disabled={isPending}
          className="self-start rounded-small bg-primary p-3 text-label text-on-primary transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:border disabled:border-outline-variant disabled:bg-surface-variant disabled:text-on-surface-variant"
        >
          {buttonLabel}
        </button>
      </form>

      {promo && (
        <>
          {copiedField && (
            <p className="bg-success-container p-4 text-label text-success desktop:col-span-2">
              ✓{" "}
              {copiedField === "subject" ? "Subject" : copiedField === "body" ? "Body" : "Caption"}{" "}
              copied.
            </p>
          )}
          <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card desktop:col-span-2 desktop:col-start-1">
            <p className="text-subheadline text-on-surface">Email subject</p>
            <p className="text-body text-on-surface-variant">{promo.subject}</p>
            <p className="text-caption text-on-surface-variant">AI generated · Read-only</p>
            <button
              type="button"
              className="self-start rounded-small border border-outline-variant bg-surface p-3 text-label text-primary transition-colors hover:bg-surface-variant"
              onClick={() => void copyPromoContent("subject", promo.subject)}
            >
              Copy
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card desktop:col-span-2 desktop:col-start-1">
            <p className="text-subheadline text-on-surface">Email body</p>
            <p className="text-body text-on-surface-variant">{promo.body}</p>
            <p className="text-caption text-on-surface-variant">AI generated · Read-only</p>
            <button
              type="button"
              className="self-start rounded-small border border-outline-variant bg-surface p-3 text-label text-primary transition-colors hover:bg-surface-variant"
              onClick={() => void copyPromoContent("body", promo.body)}
            >
              Copy
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card desktop:col-span-2 desktop:col-start-1">
            <p className="text-subheadline text-on-surface">Social caption</p>
            <p className="text-body text-on-surface-variant">{promo.caption}</p>
            <p className="text-caption text-on-surface-variant">AI generated · Read-only</p>
            <button
              type="button"
              className="self-start rounded-small border border-outline-variant bg-surface p-3 text-label text-primary transition-colors hover:bg-surface-variant"
              onClick={() => void copyPromoContent("caption", promo.caption)}
            >
              Copy
            </button>
          </div>
        </>
      )}
    </>
  );
}
