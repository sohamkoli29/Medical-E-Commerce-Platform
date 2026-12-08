import { ClipboardList, FileUp } from "lucide-react";
import Link from "next/link";

/** The two cards beside the banner, like 1mg's "Order with prescription" panel. */
export function QuickActions() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
      <div className="flex items-center gap-4 rounded-sheet bg-card p-4 shadow-[0_1px_2px_rgb(24_33_47/0.06)]">
        <span className="grid size-12 shrink-0 place-items-center rounded-pill bg-chemist-tint text-chemist" aria-hidden>
          <FileUp className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Order with prescription</p>
          <p className="text-sm text-ink-soft">Upload a photo and we&apos;ll add the medicines for you.</p>
        </div>
        <span className="shrink-0 rounded bg-calamine px-2 py-1 text-xs font-bold text-offer">Coming soon</span>
      </div>
      <Link href="/account/history" className="flex items-center gap-4 rounded-sheet bg-card p-4 shadow-[0_1px_2px_rgb(24_33_47/0.06)] hover:ring-1 hover:ring-chemist/30">
        <span className="grid size-12 shrink-0 place-items-center rounded-pill bg-[#e7f6ef] text-save" aria-hidden>
          <ClipboardList className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Reorder your medicines</p>
          <p className="text-sm text-ink-soft">Everything you&apos;ve bought, ready to order again in one tap.</p>
        </div>
      </Link>
    </div>
  );
}
