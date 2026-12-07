import Link from "next/link";
import { site } from "@/lib/site";

export function Logo() {
  return (
    <Link href="/" className="tap -ml-1 flex items-center gap-2.5 rounded-md px-1" aria-label={`${site.name} home`}>
      <span className="grid size-9 place-items-center rounded-md bg-chemist text-white" aria-hidden>
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
          <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" />
        </svg>
      </span>
      <span className="font-display text-xl font-bold tracking-tight text-ink">{site.name}</span>
    </Link>
  );
}
