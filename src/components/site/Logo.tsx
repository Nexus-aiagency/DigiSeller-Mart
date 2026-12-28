import { Link } from "@tanstack/react-router";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="flex shrink-0 items-center gap-3">
      <span className="grid size-10 place-items-center rounded-xl border border-border bg-gradient-to-br from-primary/70 to-accent/50 font-display text-lg font-bold text-primary-foreground">
        D
      </span>
      {compact ? null : (
        <span className="font-display text-xl font-bold tracking-tight">DigiSeller Mart</span>
      )}
    </Link>
  );
}
