import { Suspense } from "react";
import { getCategories } from "@/lib/catalog";
import { CartLink } from "./cart-link";
import { CategoryNav } from "./category-nav";
import { DeliveryPincode } from "./delivery-pincode";
import { HeaderSearch, HeaderSearchFallback } from "./header-search";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";

export async function SiteHeader() {
  const categories = await getCategories().catch(() => []);
  return (
    <header className="sticky top-0 z-40 bg-card shadow-[0_1px_0_var(--foil),0_2px_8px_-4px_rgb(24_33_47/0.12)]">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Logo />
        <DeliveryPincode className="hidden md:flex" />
        <Suspense fallback={<HeaderSearchFallback className="hidden flex-1 md:block" />}>
          <HeaderSearch className="hidden flex-1 md:block" />
        </Suspense>
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <UserMenu />
          <CartLink />
        </div>
      </div>
      {/* Phones: search gets its own full-width row. */}
      <div className="px-4 pb-3 sm:px-6 md:hidden">
        <Suspense fallback={<HeaderSearchFallback />}>
          <HeaderSearch id="site-search-mobile" />
        </Suspense>
      </div>
      <div className="hidden md:block">
        <CategoryNav categories={categories} />
      </div>
    </header>
  );
}
