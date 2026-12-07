export function AuthDivider() {
  return (
    <div className="flex items-center gap-3 text-sm text-ink-soft" role="separator" aria-label="or">
      <span className="h-px flex-1 bg-foil" />
      or use your email
      <span className="h-px flex-1 bg-foil" />
    </div>
  );
}
