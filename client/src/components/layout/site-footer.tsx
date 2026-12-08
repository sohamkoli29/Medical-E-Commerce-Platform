import { Banknote, FileText, RotateCcw, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { site } from "@/lib/site";

const promises = [
  { icon: FileText, title: "Full composition listed", text: "Ingredients and strength on every product" },
  { icon: ShieldCheck, title: "Prescription items flagged", text: "Rx medicines are clearly marked" },
  { icon: Banknote, title: "Cash on delivery", text: "Pay when your order arrives" },
  { icon: RotateCcw, title: "Reorder in one tap", text: "From your medicine history" },
];

export async function SiteFooter() {
  const categories = await getCategories().catch(() => []);
  return (
    <footer className="mt-12">
      <div className="border-y border-foil bg-card">
        <ul className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-pill bg-chemist-tint text-chemist" aria-hidden>
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="block text-xs text-ink-soft">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-navy text-white/80">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-[2fr_1fr_1fr_1fr] lg:px-8">
          <div className="flex max-w-sm flex-col gap-3">
            <p className="text-xl font-extrabold text-white">{site.name}</p>
            <p className="text-sm">
              Everyday medicines, vitamins and health essentials, delivered with the composition and strength on every
              product.
            </p>
          </div>
          <nav aria-label="Shop categories" className="flex flex-col text-sm">
            <p className="mb-2 font-semibold text-white">Shop</p>
            {categories.map((c) => (
              <Link key={c.slug} href={`/medicines?category=${c.slug}`} className="py-1.5 hover:text-white">
                {c.name}
              </Link>
            ))}
          </nav>
          <nav aria-label="Your account" className="flex flex-col text-sm">
            <p className="mb-2 font-semibold text-white">Your account</p>
            <Link href="/account" className="py-1.5 hover:text-white">Profile</Link>
            <Link href="/account/history" className="py-1.5 hover:text-white">Medicine history</Link>
            <Link href="/account/addresses" className="py-1.5 hover:text-white">Saved addresses</Link>
            <Link href="/cart" className="py-1.5 hover:text-white">Cart</Link>
          </nav>
          <div className="flex flex-col gap-2 text-sm">
            <p className="font-semibold text-white">Payment</p>
            <p>Cash on delivery, UPI (demo)</p>
            <p className="mt-2 font-semibold text-white">Delivery</p>
            <p>Free on every order</p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-white/60 sm:px-6 lg:px-8">
            <p>
              Product information is for general reference only and isn&apos;t a substitute for advice from a doctor or
              pharmacist. Always read the label, and see a doctor if symptoms are severe or don&apos;t improve.
            </p>
            <p>A demo store built for an internship project. Brands are fictional and no real orders are fulfilled.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
