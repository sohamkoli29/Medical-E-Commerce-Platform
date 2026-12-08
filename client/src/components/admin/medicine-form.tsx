"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ExternalLink, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch, type Path } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { dosageFormLabel } from "@/components/medicine/dosage-form";
import { ProductImage } from "@/components/medicine/product-image";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { useAdminCategories, useSaveMedicine } from "@/hooks/use-admin";
import { ApiClientError } from "@/lib/api";
import type { AdminMedicine } from "@/types/admin";
import type { DosageForm } from "@/types/medicine";

const FORMS = Object.keys(dosageFormLabel) as DosageForm[];

// Mirrors server/src/validators/admin.validator.ts. Numbers are kept as strings in the form
// and converted on submit, so empty fields show a clear message instead of NaN.
const numberText = (msg: string) => z.string().trim().min(1, msg).refine((v) => !Number.isNaN(Number(v)), msg);

const schema = z
  .object({
    name: z.string().trim().min(3, "Name must be at least 3 characters").max(120),
    brand: z.string().trim().min(2, "Enter the brand").max(80),
    categoryId: z.string().min(1, "Choose a category"),
    dosageForm: z.enum(FORMS as [DosageForm, ...DosageForm[]]),
    strength: z.string().trim().min(1, "Enter the strength, e.g. 500 mg or 100 ml").max(60),
    composition: z.string().trim().min(3, "Enter the composition").max(300),
    description: z
      .string()
      .trim()
      .min(20, "Write at least 20 characters: what it's used for and a line on safe use")
      .max(2000),
    price: numberText("Enter a selling price").refine((v) => Number(v) > 0, "Must be more than 0"),
    mrp: numberText("Enter the MRP").refine((v) => Number(v) > 0, "Must be more than 0"),
    stock: numberText("Enter the stock").refine((v) => Number.isInteger(Number(v)) && Number(v) >= 0, "Use a whole number, 0 or more"),
    imageUrl: z
      .string()
      .trim()
      .refine((v) => v.startsWith("/medicines/") || /^https:\/\/\S+$/.test(v), "Use /medicines/… or an https:// link"),
    tags: z.string().max(400),
    requiresPrescription: z.boolean(),
    isFeatured: z.boolean(),
  })
  .refine((v) => Number(v.price) <= Number(v.mrp), { message: "Selling price can't be more than MRP", path: ["price"] });

type Values = z.infer<typeof schema>;

const selectClass =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-body focus-visible:border-chemist focus-visible:outline-none aria-invalid:border-rx";
const textareaClass =
  "min-h-28 w-full rounded-md border border-input bg-card px-3.5 py-3 text-body focus-visible:border-chemist focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-chemist/20 aria-invalid:border-rx";

export function MedicineForm({ medicine }: { medicine?: AdminMedicine }) {
  const router = useRouter();
  const categories = useAdminCategories();
  const save = useSaveMedicine();

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: medicine?.name ?? "",
      brand: medicine?.brand ?? "",
      categoryId: medicine?.categoryId ?? "",
      dosageForm: medicine?.dosageForm ?? "TABLET",
      strength: medicine?.strength ?? "",
      composition: medicine?.composition ?? "",
      description: medicine?.description ?? "",
      price: medicine ? String(medicine.price) : "",
      mrp: medicine ? String(medicine.mrp) : "",
      stock: medicine ? String(medicine.stock) : "0",
      imageUrl: medicine?.imageUrl ?? "/medicines/tablet.svg",
      tags: medicine?.tags.join(", ") ?? "",
      requiresPrescription: medicine?.requiresPrescription ?? false,
      isFeatured: medicine?.isFeatured ?? false,
    },
  });
  const { errors, isDirty } = form.formState;
  const [imageUrl, dosageForm, previewName, previewStrength, previewBrand] = useWatch({
    control: form.control,
    name: ["imageUrl", "dosageForm", "name", "strength", "brand"],
  });
  const presetImage = `/medicines/${dosageForm.toLowerCase()}.svg`;

  const onSubmit = form.handleSubmit((v) => {
    const values = {
      ...v,
      price: Number(v.price),
      mrp: Number(v.mrp),
      stock: Number(v.stock),
      tags: v.tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 12),
    };
    save.mutate(
      { id: medicine?.id, values },
      {
        onSuccess: (saved) => {
          toast.success(medicine ? `Saved ${saved.name}` : `Added ${saved.name}`);
          router.push("/admin/medicines");
        },
        onError: (err) => {
          if (err instanceof ApiClientError) {
            const fieldErrors = (err.details as { fieldErrors?: Record<string, string[]> } | undefined)?.fieldErrors ?? {};
            for (const [field, msgs] of Object.entries(fieldErrors)) {
              if (msgs[0]) form.setError(field as Path<Values>, { message: msgs[0] });
            }
            toast.error(err.message);
          } else {
            toast.error("Couldn't save. Try again.");
          }
        },
      },
    );
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-display-sm font-bold">{medicine ? `Edit ${medicine.name}` : "Add a medicine"}</h1>
        {medicine && (
          <Link href={`/medicines/${medicine.slug}`} target="_blank" className="tap inline-flex items-center gap-1.5 text-sm font-bold text-chemist hover:underline">
            View in shop <ExternalLink className="size-4" aria-hidden />
          </Link>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <div className="flex flex-col gap-6">
          <fieldset className="flex flex-col gap-4 rounded-label border border-foil bg-card p-4 sm:p-5">
            <legend className="px-1 text-lg font-bold">Product</legend>
            <FormField label="Name" error={errors.name?.message} hint="Include the strength and form, e.g. Paracetamol 500 mg Tablets">
              {(a) => <Input {...a} {...form.register("name")} />}
            </FormField>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Brand" error={errors.brand?.message}>
                {(a) => <Input {...a} {...form.register("brand")} />}
              </FormField>
              <FormField label="Category" error={errors.categoryId?.message}>
                {(a) => (
                  <select {...a} className={selectClass} {...form.register("categoryId")}>
                    <option value="">Choose a category</option>
                    {categories.data?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                )}
              </FormField>
              <FormField label="Dosage form" error={errors.dosageForm?.message}>
                {(a) => (
                  <select {...a} className={selectClass} {...form.register("dosageForm")}>
                    {FORMS.map((f) => <option key={f} value={f}>{dosageFormLabel[f]}</option>)}
                  </select>
                )}
              </FormField>
              <FormField label="Strength" error={errors.strength?.message}>
                {(a) => <Input {...a} placeholder="500 mg" {...form.register("strength")} />}
              </FormField>
            </div>
            <FormField label="Composition" error={errors.composition?.message}>
              {(a) => <Input {...a} placeholder="Paracetamol IP 500 mg" {...form.register("composition")} />}
            </FormField>
            <FormField
              label="Description"
              error={errors.description?.message}
              hint="Keep it factual: what it's commonly used for and a reminder to follow the label or a doctor's advice. Don't make medical claims."
            >
              {(a) => <textarea {...a} rows={4} className={textareaClass} {...form.register("description")} />}
            </FormField>
            <FormField label="Search tags" error={errors.tags?.message} hint="Comma-separated, e.g. fever, headache">
              {(a) => <Input {...a} {...form.register("tags")} />}
            </FormField>
          </fieldset>

          <fieldset className="flex flex-col gap-4 rounded-label border border-foil bg-card p-4 sm:p-5">
            <legend className="px-1 text-lg font-bold">Price and stock</legend>
            <div className="grid gap-4 sm:grid-cols-3">
              <FormField label="Selling price (₹)" error={errors.price?.message}>
                {(a) => <Input {...a} inputMode="decimal" {...form.register("price")} />}
              </FormField>
              <FormField label="MRP (₹)" error={errors.mrp?.message}>
                {(a) => <Input {...a} inputMode="decimal" {...form.register("mrp")} />}
              </FormField>
              <FormField label="Stock" error={errors.stock?.message}>
                {(a) => <Input {...a} inputMode="numeric" {...form.register("stock")} />}
              </FormField>
            </div>
            <label className="tap flex cursor-pointer items-start gap-3">
              <input type="checkbox" className="mt-1 size-5 shrink-0 accent-rx" {...form.register("requiresPrescription")} />
              <span>
                <span className="font-bold">Prescription required</span>
                <span className="block text-sm text-ink-soft">Shows the Rx badge and prescription notices. The AI assistant will never suggest it.</span>
              </span>
            </label>
            <label className="tap flex cursor-pointer items-center gap-3">
              <input type="checkbox" className="size-5 accent-chemist" {...form.register("isFeatured")} />
              <span className="font-bold">Feature on the home page</span>
            </label>
          </fieldset>
        </div>

        <fieldset className="flex flex-col gap-4 rounded-label border border-foil bg-card p-4 sm:p-5 lg:sticky lg:top-24">
          <legend className="px-1 text-lg font-bold">Image</legend>
          <div className="relative aspect-[6/5] overflow-hidden rounded-md border border-foil bg-card p-2">
            <ProductImage
              name={previewName || "New medicine"}
              strength={previewStrength || "Strength"}
              imageUrl={imageUrl}
              brand={previewBrand || undefined}
              dosageForm={imageUrl.startsWith("/medicines/") ? dosageForm : undefined}
            />
          </div>
          <p className="text-xs text-ink-soft">
            Leave the placeholder path to use a generated pack shot with this medicine&apos;s name and strength, or paste an https:// photo link.
          </p>
          <FormField label="Image path or link" error={errors.imageUrl?.message}>
            {(a) => <Input {...a} {...form.register("imageUrl")} />}
          </FormField>
          {imageUrl !== presetImage && (
            <Button type="button" variant="outline" size="sm" onClick={() => form.setValue("imageUrl", presetImage, { shouldDirty: true })}>
              Use the {dosageFormLabel[dosageForm].toLowerCase()} placeholder
            </Button>
          )}
        </fieldset>
      </div>

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] z-10 -mx-4 flex gap-3 border-t border-foil bg-chalk/95 px-4 py-3 backdrop-blur md:bottom-0 sm:mx-0 sm:rounded-label sm:border">
        <Button type="submit" disabled={save.isPending || (medicine && !isDirty)}>
          {save.isPending && <LoaderCircle className="animate-spin" aria-hidden />}
          {medicine ? "Save changes" : "Add medicine"}
        </Button>
        <Button asChild variant="ghost">
          <Link href="/admin/medicines">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
