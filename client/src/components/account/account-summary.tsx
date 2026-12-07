"use client";

import { LoaderCircle, LogOut, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLogout, useMe } from "@/hooks/use-auth";

export function AccountSummary() {
  const router = useRouter();
  const { data: user, isPending, isError } = useMe();
  const logout = useLogout();

  const loggingOut = logout.isPending || logout.isSuccess;

  // The cookie existed but the API rejected it (expired or revoked): back to login.
  // Skipped during logout, which clears the user on purpose and goes home instead.
  useEffect(() => {
    if (!isPending && user === null && !loggingOut) router.replace("/login?next=/account");
  }, [isPending, user, loggingOut, router]);

  if (isPending || user === null) {
    return (
      <p className="flex items-center gap-2 text-ink-soft" role="status">
        <LoaderCircle className="size-5 animate-spin" aria-hidden /> Loading your account…
      </p>
    );
  }

  if (isError || !user) {
    return <p className="text-rx">Couldn&apos;t load your account. Refresh the page to try again.</p>;
  }

  const joined = new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  return (
    <div className="flex max-w-xl flex-col gap-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-display font-bold">Hello, {user.name.split(" ")[0]}</h1>
        <p className="text-ink-soft">Member since {joined}</p>
      </div>

      <dl className="grid gap-x-6 gap-y-3 rounded-label border border-foil bg-card p-5 sm:grid-cols-[8rem_1fr]">
        <dt className="font-bold">Name</dt>
        <dd>{user.name}</dd>
        <dt className="font-bold">Email</dt>
        <dd className="break-all">{user.email}</dd>
        <dt className="font-bold">Phone</dt>
        <dd>{user.phone ?? <span className="text-ink-soft">Not added yet</span>}</dd>
        {user.role === "ADMIN" && (
          <>
            <dt className="font-bold">Role</dt>
            <dd className="flex items-center gap-1.5 text-chemist-deep">
              <ShieldCheck className="size-4" aria-hidden /> Administrator
            </dd>
          </>
        )}
      </dl>

      <Button
        variant="outline"
        className="self-start"
        disabled={logout.isPending}
        onClick={() =>
          logout.mutate(undefined, {
            onSuccess: () => {
              toast.success("Logged out");
              router.replace("/");
              router.refresh();
            },
            onError: () => toast.error("Couldn't log out. Try again."),
          })
        }
      >
        <LogOut aria-hidden /> {logout.isPending ? "Logging out…" : "Log out"}
      </Button>
    </div>
  );
}
