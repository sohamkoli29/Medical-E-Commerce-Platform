import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function MedicineNotFound() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col items-start gap-4 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-display font-bold">This medicine isn&apos;t in our catalogue</h1>
      <p className="max-w-xl text-ink-soft">It may have been removed, or the link is mistyped. Search for it by its generic name instead.</p>
      <Button asChild>
        <Link href="/medicines">Browse medicines</Link>
      </Button>
    </main>
  );
}
