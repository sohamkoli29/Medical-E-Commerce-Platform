import Link from "next/link";
import { site } from "@/lib/site";

export function Logo() {
  return (
    <Link href="/" className="tap -ml-1 flex shrink-0 items-center gap-2 rounded-md px-1" aria-label={`${site.name} home`}>
      <span className="grid size-9 place-items-center rounded-lg bg-chemist text-white" aria-hidden>
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
          <path d="M9.5 3h5v6.5H21v5h-6.5V21h-5v-6.5H3v-5h6.5z" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[1.375rem] font-extrabold tracking-tight text-ink">{site.name}</span>
        <span className="text-[0.6875rem] font-semibold text-ink-soft">pharmacy</span>
      </span>
    </Link>
  );
}
