export default function Loading() {
  return (
    <main className="mx-auto grid w-full max-w-7xl gap-4 px-4 pt-10 sm:px-6 md:grid-cols-2 lg:grid-cols-[5fr_6fr_20rem] lg:px-8" aria-busy>
      <div className="aspect-[6/5] animate-pulse rounded-label bg-card" />
      <div className="flex flex-col gap-4">
        <div className="h-40 animate-pulse rounded-label bg-card" />
        <div className="h-48 animate-pulse rounded-label bg-card" />
      </div>
      <div className="hidden h-72 animate-pulse rounded-label bg-card lg:block" />
    </main>
  );
}
