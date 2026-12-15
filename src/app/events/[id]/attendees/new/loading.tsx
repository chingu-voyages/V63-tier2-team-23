"use client";
import Feedback from "@/components/Feedback/Feedback";

export default function AddAttendeeLoading() {
  return (
    <div className="p-6">
      <Feedback type="loading" message="Loading form..." />
    </div>
  );
}
