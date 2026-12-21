"use client";
import { useActionState, useState } from "react";
import { createPromoAction, type PromoActionState } from "@/app/actions/promo";
import { useParams } from "next/navigation";

const initialPromoState: PromoActionState = {
  error: null,
  data: null,
};

export default function PromoForm() {
  const { id: event_id } = useParams();
  const [state, formAction, isPending] = useActionState(createPromoAction, initialPromoState);

  const [requestMessage, setRequestMessage] = useState<string>(state?.data?.request_message || "");

  const lastResultMessage = state?.data?.request_message ?? "";
  const hasResult = Boolean(state?.data);
  const isEmpty = requestMessage.trim().length === 0;
  const hasEdited = requestMessage !== lastResultMessage;

  const isDisabled = isEmpty || isPending || (hasResult && !hasEdited);

  const buttonLabel = isPending ? "Generating..." : hasResult ? "Generate again" : "Generate";

  return (
    <>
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
          disabled={isDisabled}
          className="self-start rounded-small bg-primary p-3 text-label text-on-primary transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:border disabled:border-outline-variant disabled:bg-surface-variant disabled:text-on-surface-variant"
        >
          {buttonLabel}
        </button>
      </form>

      {state.data && (
        <>
          <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card desktop:col-span-2 desktop:col-start-1">
            <p className="text-subheadline text-on-surface">Email subject</p>
            <p className="text-body text-on-surface-variant">{state.data.subject}</p>
            <p className="text-caption text-on-surface-variant">AI generated · Read-only</p>
            <button
              type="button"
              className="self-start rounded-small border border-outline-variant bg-surface p-3 text-label text-primary transition-colors hover:bg-surface-variant"
              onClick={() => navigator.clipboard.writeText(state.data!.subject)}
            >
              Copy
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card desktop:col-span-2 desktop:col-start-1">
            <p className="text-subheadline text-on-surface">Email body</p>
            <p className="text-body text-on-surface-variant">{state.data.body}</p>
            <p className="text-caption text-on-surface-variant">AI generated · Read-only</p>
            <button
              type="button"
              className="self-start rounded-small border border-outline-variant bg-surface p-3 text-label text-primary transition-colors hover:bg-surface-variant"
              onClick={() => navigator.clipboard.writeText(state.data!.body)}
            >
              Copy
            </button>
          </div>

          <div className="flex flex-col gap-3 rounded-medium border border-outline-variant bg-surface p-6 shadow-card desktop:col-span-2 desktop:col-start-1">
            <p className="text-subheadline text-on-surface">Social caption</p>
            <p className="text-body text-on-surface-variant">{state.data.caption}</p>
            <p className="text-caption text-on-surface-variant">AI generated · Read-only</p>
            <button
              type="button"
              className="self-start rounded-small border border-outline-variant bg-surface p-3 text-label text-primary transition-colors hover:bg-surface-variant"
              onClick={() => navigator.clipboard.writeText(state.data!.caption)}
            >
              Copy
            </button>
          </div>
        </>
      )}
    </>
  );
}
