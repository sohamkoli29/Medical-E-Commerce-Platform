import { ApiStatus } from "@/components/api-status";
import { BlisterStrip } from "@/components/blister-strip";
import { site } from "@/lib/site";

// Phase 1 placeholder. Phase 3 replaces this with the real storefront home page.
const categories = [
  { name: "Pain Relief", slug: "pain-relief" },
  { name: "Cold & Flu", slug: "cold-and-flu" },
  { name: "Digestive Care", slug: "digestive-care" },
  { name: "Vitamins & Supplements", slug: "vitamins-and-supplements" },
  { name: "Skin Care", slug: "skin-care" },
  { name: "Diabetes Care", slug: "diabetes-care" },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <section className="flex max-w-2xl flex-col gap-4">
        <h1 className="text-display sm:text-display-lg font-bold">{site.tagline}</h1>
        <p className="text-ink-soft">{site.description}</p>
      </section>

      <BlisterStrip categories={categories} />

      <section className="flex flex-col gap-3 border-t border-foil pt-6">
        <h2 className="text-display-sm font-semibold">Setup check</h2>
        <ApiStatus />
      </section>
    </main>
  );
}
