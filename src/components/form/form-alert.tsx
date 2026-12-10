import { CircleX } from "lucide-react";

/** Inline error banner shown above a form. Renders nothing when there is no message. */
export function FormAlert({ message }: { message?: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="mb-6 flex items-center gap-2.5 rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 text-[13px] font-medium text-destructive"
    >
      <CircleX className="h-4 w-4 shrink-0" />
      {message}
    </div>
  );
}
