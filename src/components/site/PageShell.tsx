import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";

/** Shared marketplace chrome with the kinetic-glass ambient backdrop. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 aurora" aria-hidden />
      <div
        className="pointer-events-none absolute -left-24 -top-24 size-[560px] rounded-[2rem] glass drift-slow"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-36 top-40 size-[480px] rounded-[2rem] glass drift-slow-alt"
        aria-hidden
      />
      <div className="relative z-10 flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </div>
    </div>
  );
}

export function SectionHeading({
  title,
  action,
}: {
  title: string;
  action?: ReactNode | undefined;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      {action}
    </div>
  );
}
