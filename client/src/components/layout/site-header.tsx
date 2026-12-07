import { Logo } from "./logo";
import { UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-foil bg-chalk/90 backdrop-blur supports-[backdrop-filter]:bg-chalk/75">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />
        <UserMenu />
      </div>
    </header>
  );
}
