"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useLogin, useMe } from "@/hooks/use-auth";
import { ApiClientError } from "@/lib/api";
import { loginSchema, type LoginValues } from "@/lib/validators/auth";
import { AuthAlert } from "./auth-alert";
import { AuthDivider } from "./auth-divider";
import { GoogleButton } from "./google-button";
import { PasswordInput } from "./password-input";

const OAUTH_ERRORS: Record<string, string> = {
  google_failed: "Google sign-in didn't complete. Try again, or log in with your email.",
  google_cancelled: "Google sign-in was cancelled.",
  google_unavailable: "Google sign-in isn't set up on this server yet. Log in with your email instead.",
};

export function LoginForm({ next, oauthError }: { next: string; oauthError?: string }) {
  const router = useRouter();
  const { data: me } = useMe();
  const login = useLogin();
  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const { errors } = form.formState;

  // Already signed in (e.g. opened /login in a new tab): go straight on.
  useEffect(() => {
    if (me) router.replace(next);
  }, [me, next, router]);

  const onSubmit = form.handleSubmit((values) => {
    login.mutate(values, {
      onSuccess: (user) => {
        toast.success(`Welcome back, ${user.name.split(" ")[0]}`);
        router.replace(next);
        router.refresh();
      },
    });
  });

  const serverError =
    login.error instanceof ApiClientError ? login.error.message : login.error ? "Couldn't log in. Try again." : null;
  const bannerError = serverError ?? (oauthError ? OAUTH_ERRORS[oauthError] : undefined);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-display font-bold">Log in</h1>
        <p className="text-ink-soft">
          New to Dawa?{" "}
          <Link href={`/signup?next=${encodeURIComponent(next)}`} className="font-semibold text-chemist underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </div>

      {bannerError && <AuthAlert message={bannerError} />}

      <GoogleButton next={next} />
      <AuthDivider />

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <FormField label="Email" error={errors.email?.message}>
          {(a11y) => <Input {...a11y} type="email" autoComplete="email" inputMode="email" {...form.register("email")} />}
        </FormField>
        <FormField label="Password" error={errors.password?.message}>
          {(a11y) => <PasswordInput {...a11y} autoComplete="current-password" {...form.register("password")} />}
        </FormField>
        <Button type="submit" size="lg" className="mt-1 w-full" disabled={login.isPending}>
          {login.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
          {login.isPending ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </div>
  );
}
