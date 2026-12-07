"use client";

import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useMe } from "@/hooks/use-auth";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

/** Header session area. Phase 3 adds search, cart and the mobile bottom bar around it. */
export function UserMenu() {
  const { data: user, isPending } = useMe();

  if (isPending) return <span className="size-11 animate-pulse rounded-pill bg-foil" aria-hidden />;

  if (!user) {
    return (
      <Button asChild variant="outline" size="sm">
        <Link href="/login">
          <CircleUserRound aria-hidden /> Log in
        </Link>
      </Button>
    );
  }

  return (
    <Link
      href="/account"
      className="tap flex items-center gap-2 rounded-pill py-1 pr-3 pl-1 hover:bg-muted"
      aria-label={`Your account, ${user.name}`}
    >
      {user.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- tiny avatar; next/image adds nothing here
        <img src={user.avatar} alt="" className="size-9 rounded-pill object-cover" referrerPolicy="no-referrer" />
      ) : (
        <span className="grid size-9 place-items-center rounded-pill bg-calamine font-display text-sm font-bold text-ink">
          {initials(user.name)}
        </span>
      )}
      <span className="hidden max-w-32 truncate font-bold sm:inline">{user.name.split(" ")[0]}</span>
    </Link>
  );
}
