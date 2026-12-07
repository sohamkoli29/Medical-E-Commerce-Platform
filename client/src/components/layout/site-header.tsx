import Link from "next/link";
import { CartLink } from "./cart-link";
import { HeaderSearch } from "./header-search";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-foil bg-chalk/90 backdrop-blur supports-[backdrop-filter]:bg-chalk/80">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 md:gap-6 lg:px-8">
        <Logo />
        <HeaderSearch className="hidden max-w-md flex-1 md:block" />
        <nav aria-label="Main" className="ml-auto hidden items-center gap-1 md:flex">
          <Link href="/medicines" className="tap flex items-center rounded-lg px-3 font-bold text-ink hover:bg-muted">
            Shop all
          </Link>
          <CartLink />
        </nav>
        {/* Below md, the bottom bar carries Shop and Cart. */}
        <div className="ml-auto md:ml-0">
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
