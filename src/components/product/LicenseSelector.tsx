import { useId, useState } from "react";
import { ShieldCheck, Briefcase, Repeat, HelpCircle, Check, ChevronDown } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { formatMoney, priceLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

export type LicenseTier = "personal" | "commercial" | "plr";

export const LICENSE_MULTIPLIERS: Record<LicenseTier, number> = {
  personal: 1,
  commercial: 2.5,
  plr: 5,
};

/** Prices use integer minor units (paise/cents), matching marketplace prices. */
export function calculateLicensePrice(basePrice: number, tier: LicenseTier): number {
  if (!Number.isFinite(basePrice) || basePrice < 0) return 0;
  return Math.round(basePrice * LICENSE_MULTIPLIERS[tier]);
}

const tiers = [
  {
    id: "personal",
    name: "Personal License",
    icon: ShieldCheck,
    badge: null,
    allowed: ["Personal use", "Non-commercial projects"],
    boundaries: "No client work, monetized media, resale, redistribution or transfer of the source files.",
    attribution: "Keep existing copyright notices. Follow any creator attribution requirements supplied with the product.",
  },
  {
    id: "commercial",
    name: "Commercial License",
    icon: Briefcase,
    badge: "Most Popular",
    allowed: ["Up to 5 commercial projects", "Client work", "Monetized media"],
    boundaries: "Limited to 5 finished commercial projects. Do not resell or redistribute the original files or offer them as a competing standalone product. Additional projects require a new license.",
    attribution: "Retain copyright notices in source files and follow the creator’s attribution terms for finished projects.",
  },
  {
    id: "plr",
    name: "PLR / Resale License",
    icon: Repeat,
    badge: "Full Rights",
    allowed: ["Rebranding", "Reselling", "Ownership rights transfer"],
    boundaries: "Rebrand and resell the licensed content. Ownership transfer applies only to rights the creator owns and expressly assigns in writing; third-party assets, trademarks and non-transferable rights are excluded.",
    attribution: "Creator attribution may be removed only where the supplied PLR terms explicitly allow it. Preserve required third-party credits and notices.",
  },
] as const;

type LicenseSelectorProps = {
  basePrice: number;
  onSelect: (selectedTier: LicenseTier) => void;
  onLicenseChange?: ((tier: LicenseTier, calculatedPrice: number) => void) | undefined;
  currency?: string | undefined;
};

export function LicenseSelector({ basePrice, onSelect, onLicenseChange, currency = "INR" }: LicenseSelectorProps) {
  const id = useId();
  const [activeLicense, setActiveLicense] = useState<LicenseTier>("personal");
  const selected = tiers.find(tier => tier.id === activeLicense) ?? tiers[0];
  const validPrice = Number.isFinite(basePrice) && basePrice >= 0;

  function select(value: string) {
    if (value !== "personal" && value !== "commercial" && value !== "plr") return;
    setActiveLicense(value);
    onSelect(value);
    onLicenseChange?.(value, calculateLicensePrice(basePrice, value));
  }

  return (
    <section className="mt-6" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="mb-3 font-display text-sm font-bold">Choose your license</h2>
      <RadioGroup value={activeLicense} onValueChange={select} disabled={!validPrice} aria-labelledby={`${id}-heading`} className="gap-3" onKeyDown={(event) => {
        if (!validPrice || !["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const index = tiers.findIndex(tier => tier.id === activeLicense);
        const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? 2 : (index + (["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : 2)) % 3;
        const next = tiers[nextIndex];
        if (!next) return;
        select(next.id);
        event.currentTarget.querySelector<HTMLButtonElement>(`[value="${next.id}"]`)?.focus();
      }}>
        {tiers.map(tier => {
          const Icon = tier.icon;
          const active = activeLicense === tier.id;
          return (
            <div key={tier.id} onClick={() => { if (validPrice) select(tier.id); }} className={cn(
              "cursor-pointer rounded-lg border bg-license-surface p-3 transition-colors motion-reduce:transition-none focus-within:ring-2 focus-within:ring-license-primary",
              active ? "border-license-primary bg-license-selected" : "border-license-border hover:border-license-primary/60",
              !validPrice && "cursor-not-allowed opacity-60",
            )}>
              <div className="flex items-start gap-2.5">
                <Icon className="mt-0.5 size-4 shrink-0 text-license-highlight" aria-hidden />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-semibold">{tier.name}</span>
                    {tier.badge ? <span className="rounded border border-license-highlight px-1.5 py-0.5 text-[10px] font-semibold text-license-highlight">{tier.badge}</span> : null}
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-sm font-semibold">{validPrice ? priceLabel(calculateLicensePrice(basePrice, tier.id), currency) : "Unavailable"}</span>
                    <span className="text-xs text-muted-foreground">{LICENSE_MULTIPLIERS[tier.id].toFixed(1)}×</span>
                  </div>
                </div>
                <RadioGroupItem id={`${id}-${tier.id}`} value={tier.id} aria-label={tier.name} className="mt-0.5 shrink-0 border-license-highlight text-license-highlight" />
              </div>
              <ul className="mt-2 space-y-1 pl-6.5">
                {tier.allowed.map(right => <li key={right} className="flex gap-1.5 text-xs leading-relaxed text-muted-foreground"><Check className="mt-0.5 size-3 shrink-0 text-license-highlight" aria-hidden />{right}</li>)}
              </ul>
            </div>
          );
        })}
      </RadioGroup>
      {!validPrice ? <p role="alert" className="mt-2 text-xs text-destructive">License pricing is currently unavailable.</p> : null}
      <Collapsible className="mt-3">
        <CollapsibleTrigger asChild>
          <Button variant="ghost" className="h-auto w-full justify-between whitespace-normal px-0 py-2 text-xs text-muted-foreground hover:bg-transparent hover:text-foreground">
            <span className="flex items-center gap-1.5"><HelpCircle className="size-4" aria-hidden />License Terms Summary</span>
            <ChevronDown className="size-4 shrink-0" aria-hidden />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="border-t border-license-border pt-3 text-xs leading-relaxed text-muted-foreground">
          <h3 className="font-semibold text-foreground">{selected.name}</h3>
          <p className="mt-2"><strong className="text-foreground">Allowed: </strong>{selected.allowed.join(", ")}.</p>
          <p className="mt-2"><strong className="text-foreground">Boundaries: </strong>{selected.boundaries}</p>
          <p className="mt-2"><strong className="text-foreground">Attribution: </strong>{selected.attribution}</p>
          <p className="mt-2">The creator’s supplied license terms govern the final purchase. Selecting a tier alone does not grant rights.</p>
          <span className="sr-only">Base price {formatMoney(basePrice, currency)}</span>
        </CollapsibleContent>
      </Collapsible>
    </section>
  );
}

export default LicenseSelector;