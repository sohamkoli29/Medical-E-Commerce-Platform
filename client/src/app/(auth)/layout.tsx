import { ClipboardList, MapPin, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";

const benefits = [
  { icon: ClipboardList, text: "See every medicine you've ordered, with dates" },
  { icon: RotateCcw, text: "Reorder a past order in one tap" },
  { icon: MapPin, text: "Save delivery addresses for a faster checkout" },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6 lg:px-8">
        <Logo />
      </header>

      <div className="mx-auto grid w-full max-w-6xl gap-12 px-4 pt-6 pb-16 sm:px-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-20 lg:px-8 lg:pt-12">
        <main className="w-full max-w-md">{children}</main>

        {/* A dispensing label: the paper slip a chemist sticks on the box. */}
        <aside className="hidden self-start lg:block" aria-label="Why create an account">
          <div className="relative max-w-md rounded-label border border-foil bg-card px-8 py-7 shadow-[0_1px_0_var(--foil),0_12px_32px_-18px_rgb(19_35_63/0.35)]">
            <span
              aria-hidden
              className="absolute inset-y-4 -left-[5px] w-2.5 bg-[radial-gradient(circle,var(--chalk)_3px,transparent_3.5px)] bg-[length:10px_14px]"
            />
            <p className="font-display text-sm font-semibold text-chemist">Your Dawa account</p>
            <h2 className="mt-1 text-display-sm font-bold">Everything you&apos;ve ordered, in one place</h2>
            <ul className="mt-6 divide-y divide-dashed divide-foil-deep border-y border-dashed border-foil-deep">
              {benefits.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 py-3.5">
                  <Icon className="size-5 shrink-0 text-chemist" aria-hidden />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-ink-soft">
              Prescription medicines are dispensed only against a valid prescription from a registered doctor.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
