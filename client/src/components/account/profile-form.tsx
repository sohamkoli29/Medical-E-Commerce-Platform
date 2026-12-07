"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useUpdateProfile, type ProfileValues } from "@/hooks/use-account";
import { useLogout, useMe } from "@/hooks/use-auth";
import { ApiClientError } from "@/lib/api";

const schema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  phone: z.string().trim().regex(/^([6-9]\d{9})?$/, "Enter a 10-digit mobile number, or leave it empty"),
  avatar: z
    .string()
    .trim()
    .max(500)
    .refine((v) => v === "" || /^https:\/\/\S+$/.test(v), "Use an https:// image link, or leave it empty"),
});

function Avatar({ name, src }: { name: string; src: string }) {
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- user-supplied URL from any host; next/image would need every host allow-listed
    <img src={src} alt="" referrerPolicy="no-referrer" className="size-20 rounded-pill border border-foil object-cover" />
  ) : (
    <span className="grid size-20 place-items-center rounded-pill bg-calamine font-display text-2xl font-bold">{initials || "?"}</span>
  );
}

export function ProfileForm() {
  const router = useRouter();
  const { data: user, isPending } = useMe();
  const update = useUpdateProfile();
  const logout = useLogout();
  const form = useForm<ProfileValues>({ resolver: zodResolver(schema), defaultValues: { name: "", phone: "", avatar: "" } });
  const { errors, isDirty } = form.formState;
  const [watchedName, watchedAvatar] = useWatch({ control: form.control, name: ["name", "avatar"] });

  useEffect(() => {
    if (user) form.reset({ name: user.name, phone: user.phone ?? "", avatar: user.avatar ?? "" });
  }, [user, form]);

  if (isPending || !user) return <div className="h-72 animate-pulse rounded-label bg-muted" aria-busy />;

  const onSubmit = form.handleSubmit((values) =>
    update.mutate(values, {
      onSuccess: (u) => {
        form.reset({ name: u.name, phone: u.phone ?? "", avatar: u.avatar ?? "" });
        toast.success("Profile updated");
      },
    }),
  );

  const joined = new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center gap-4">
        <Avatar name={watchedName || user.name} src={watchedAvatar} />
        <div className="min-w-0">
          <h1 className="text-display-sm font-bold">{user.name}</h1>
          <p className="break-all text-ink-soft">{user.email}</p>
          <p className="text-sm text-ink-soft">Member since {joined}</p>
        </div>
      </div>

      <form onSubmit={onSubmit} noValidate className="flex max-w-xl flex-col gap-4 rounded-label border border-foil bg-card p-4 sm:p-6">
        <h2 className="text-xl font-bold">Personal details</h2>
        <FormField label="Full name" error={errors.name?.message}>
          {(a) => <Input {...a} autoComplete="name" {...form.register("name")} />}
        </FormField>
        <FormField label="Mobile number" error={errors.phone?.message} hint="Used for delivery updates">
          {(a) => <Input {...a} type="tel" inputMode="numeric" maxLength={10} autoComplete="tel-national" {...form.register("phone")} />}
        </FormField>
        <FormField label="Profile photo link" error={errors.avatar?.message} hint="An https:// link to an image. Google sign-in fills this in for you.">
          {(a) => <Input {...a} type="url" inputMode="url" placeholder="https://" {...form.register("avatar")} />}
        </FormField>
        <FormField label="Email">
          {(a) => <Input {...a} value={user.email} readOnly disabled />}
        </FormField>
        {update.error && (
          <p role="alert" className="text-sm text-rx">
            {update.error instanceof ApiClientError ? update.error.message : "Couldn't save your profile. Try again."}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={!isDirty || update.isPending}>
            {update.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
            Save changes
          </Button>
          {isDirty && (
            <Button type="button" variant="ghost" onClick={() => form.reset()}>
              Discard
            </Button>
          )}
        </div>
      </form>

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
