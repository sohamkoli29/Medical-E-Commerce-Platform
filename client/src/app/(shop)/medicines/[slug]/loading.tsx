export default function Loading() {
  return (
    <main className="mx-auto grid w-full max-w-6xl gap-8 px-4 pt-10 sm:px-6 lg:grid-cols-[5fr_6fr] lg:px-8" aria-busy>
      <div className="aspect-square animate-pulse rounded-sheet bg-muted" />
      <div className="flex flex-col gap-4">
        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        <div className="h-10 w-4/5 animate-pulse rounded bg-muted" />
        <div className="h-12 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-4 h-24 animate-pulse rounded-label bg-muted" />
        <div className="h-40 animate-pulse rounded-label bg-muted" />
      </div>
    </main>
  );
}
