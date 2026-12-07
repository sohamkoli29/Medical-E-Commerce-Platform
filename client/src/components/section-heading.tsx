import Link from "next/link";

export function SectionHeading({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 sm:mb-6">
      <h2 className="text-display-sm font-bold">{title}</h2>
      {href && linkLabel && (
        <Link href={href} className="tap flex shrink-0 items-center font-bold text-chemist underline-offset-4 hover:underline">
          {linkLabel}
        </Link>
      )}
    </div>
  );
}
