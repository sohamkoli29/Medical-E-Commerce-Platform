"use client";

import { CircleUserRound } from "lucide-react";
import Link from "next/link";
import { useMe } from "@/hooks/use-auth";

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

export function UserMenu() {
  const { data: user, isPending } = useMe();

  if (isPending) return <span className="h-9 w-24 animate-pulse rounded-md bg-muted" aria-hidden />;

  if (!user) {
    return (
      <Link href="/login" className="tap flex items-center gap-2 rounded-md px-2 font-semibold text-ink hover:bg-muted">
        <CircleUserRound className="size-6" aria-hidden />
        <span className="hidden sm:inline">Login</span>
        <span className="hidden text-ink-soft lg:inline">/ Sign up</span>
      </Link>
    );
  }

  return (
    <Link href="/account" className="tap flex items-center gap-2 rounded-md px-2 hover:bg-muted" aria-label={`Your account, ${user.name}`}>
      {user.avatar ? (
        // eslint-disable-next-line @next/next/no-img-element -- tiny avatar from any host
        <img src={user.avatar} alt="" className="size-8 rounded-pill object-cover" referrerPolicy="no-referrer" />
      ) : (
        <span className="grid size-8 place-items-center rounded-pill bg-chemist-tint text-xs font-bold text-chemist-deep">
          {initials(user.name)}
        </span>
      )}
      <span className="hidden max-w-28 truncate text-sm font-semibold sm:inline">Hi, {user.name.split(" ")[0]}</span>
    </Link>
  );
}
