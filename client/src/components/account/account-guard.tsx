"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useMe } from "@/hooks/use-auth";
import { useUi } from "@/store/ui";

/**
 * The proxy only checks that a session cookie exists. If the API then rejects it
 * (expired, user deleted), send the person to log in rather than showing empty pages.
 */
export function AccountGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: me, isPending } = useMe();
  const loggingOut = useUi((s) => s.loggingOut);

  useEffect(() => {
    if (!isPending && me === null && !loggingOut) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [isPending, me, loggingOut, pathname, router]);

  return children;
}
