import type { ReactNode } from "react";
import { HealthAssistant } from "@/components/assistant/health-assistant";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      {/* Bottom padding keeps content clear of the mobile tab bar. */}
      <div className="pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
        {children}
        <SiteFooter />
      </div>
      <MobileNav />
      <HealthAssistant />
    </>
  );
}
