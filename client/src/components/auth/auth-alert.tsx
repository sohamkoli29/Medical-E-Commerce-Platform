import { TriangleAlert } from "lucide-react";

export function AuthAlert({ message }: { message: string }) {
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-label border border-rx/30 bg-rx-tint px-3.5 py-3 text-ink">
      <TriangleAlert className="mt-0.5 size-5 shrink-0 text-rx" aria-hidden />
      <p>{message}</p>
    </div>
  );
}
