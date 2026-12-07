import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-4 px-4">
      <h1 className="text-display font-bold">This page isn&apos;t on the shelf</h1>
      <p className="text-ink-soft">The link may be old or mistyped. Head back to the shop to keep browsing.</p>
      <Button asChild className="self-start">
        <Link href="/">Go to the shop</Link>
      </Button>
    </main>
  );
}
