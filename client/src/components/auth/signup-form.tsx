"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm, type Path } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useMe, useSignup } from "@/hooks/use-auth";
import { ApiClientError } from "@/lib/api";
import { signupSchema, type SignupValues } from "@/lib/validators/auth";
import { AuthAlert } from "./auth-alert";
import { AuthDivider } from "./auth-divider";
import { GoogleButton } from "./google-button";
import { PasswordInput } from "./password-input";

interface FieldErrorDetails {
  fieldErrors?: Partial<Record<keyof SignupValues, string[]>>;
}

export function SignupForm({ next }: { next: string }) {
  const router = useRouter();
  const { data: me } = useMe();
  const signup = useSignup();
  const form = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const { errors } = form.formState;

  useEffect(() => {
    if (me) router.replace(next);
  }, [me, next, router]);

  const onSubmit = form.handleSubmit((values) => {
    signup.mutate(values, {
      onSuccess: (user) => {
        toast.success(`Account created. Welcome, ${user.name.split(" ")[0]}`);
        router.replace(next);
        router.refresh();
      },
      onError: (err) => {
        // Put server-side field errors next to the right input.
        if (err instanceof ApiClientError) {
          const fieldErrors = (err.details as FieldErrorDetails | undefined)?.fieldErrors ?? {};
          for (const [field, messages] of Object.entries(fieldErrors)) {
            if (messages?.[0]) form.setError(field as Path<SignupValues>, { message: messages[0] });
          }
        }
      },
    });
  });

  const hasFieldErrors = Object.keys(errors).length > 0;
  const bannerError =
    signup.error && !hasFieldErrors
      ? signup.error instanceof ApiClientError
        ? signup.error.message
        : "Couldn't create your account. Try again."
      : null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-display font-bold">Create your account</h1>
        <p className="text-ink-soft">
          Already have one?{" "}
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-chemist underline-offset-4 hover:underline">
            Log in
          </Link>
        </p>
      </div>

      {bannerError && <AuthAlert message={bannerError} />}

      <GoogleButton next={next} />
      <AuthDivider />

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <FormField label="Full name" error={errors.name?.message}>
          {(a11y) => <Input {...a11y} autoComplete="name" {...form.register("name")} />}
        </FormField>
        <FormField label="Email" error={errors.email?.message}>
          {(a11y) => <Input {...a11y} type="email" autoComplete="email" inputMode="email" {...form.register("email")} />}
        </FormField>
        <FormField
          label="Password"
          error={errors.password?.message}
          hint="At least 8 characters, with a letter and a number"
        >
          {(a11y) => <PasswordInput {...a11y} autoComplete="new-password" {...form.register("password")} />}
        </FormField>
        <Button type="submit" size="lg" className="mt-1 w-full" disabled={signup.isPending}>
          {signup.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
          {signup.isPending ? "Creating account…" : "Create account"}
        </Button>
      </form>
    </div>
  );
}
