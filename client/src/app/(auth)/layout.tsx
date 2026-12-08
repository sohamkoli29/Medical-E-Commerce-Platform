import { ClipboardList, MapPin, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { PackShot } from "@/components/medicine/pack-shot";

const benefits = [
  { icon: ClipboardList, text: "See every medicine you've ordered" },
  { icon: RotateCcw, text: "Reorder a past order in one tap" },
  { icon: MapPin, text: "Save addresses for a faster checkout" },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-foil bg-card">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <Logo />
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-4xl flex-1 items-start px-4 py-6 sm:px-6 sm:py-10">
        <div className="grid w-full overflow-hidden rounded-sheet bg-card shadow-[0_2px_12px_-4px_rgb(24_33_47/0.15)] md:grid-cols-[5fr_6fr]">
          <aside className="relative hidden flex-col justify-between gap-6 overflow-hidden bg-chemist p-8 text-white md:flex" aria-label="Why create an account">
            <div>
              <p className="text-2xl leading-tight font-extrabold">Your medicines, sorted.</p>
              <ul className="mt-6 flex flex-col gap-4">
                {benefits.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 text-sm">
                    <span className="grid size-9 shrink-0 place-items-center rounded-pill bg-white/15" aria-hidden>
                      <Icon className="size-4" />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative -mx-4 -mb-4 h-44" aria-hidden>
              <div className="absolute bottom-0 left-0 w-[62%]"><PackShot name="Vitamin C" strength="500 mg" brand="Konkan Remedies" form="TABLET" /></div>
              <div className="absolute right-0 bottom-2 w-[48%]"><PackShot name="Antacid Mint" strength="170 ml" brand="Deccan Health" form="SYRUP" /></div>
            </div>
          </aside>
          <main className="p-6 sm:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
