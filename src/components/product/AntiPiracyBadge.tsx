import { useId, useState } from "react";
import { FileText, Lock, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { LicenseTier } from "@/components/product/LicenseSelector";

export interface AntiPiracyBadgeProps {
  productName: string;
  buyerEmail?: string | undefined;
  orderId?: string | undefined;
  selectedTier: LicenseTier;
  acknowledged: boolean;
  onAcknowledgmentChange: (accepted: boolean) => void;
}

const TIER_NAMES: Record<LicenseTier, string> = {
  personal: "personal",
  commercial: "commercial",
  plr: "PLR / resale",
};

/** Preview only: this component never alters files or establishes purchased rights. */
export function AntiPiracyBadge({
  productName,
  buyerEmail,
  orderId,
  selectedTier,
  acknowledged,
  onAcknowledgmentChange,
}: AntiPiracyBadgeProps) {
  const acknowledgmentId = useId();
  const noteId = useId();
  const [previewOpen, setPreviewOpen] = useState(false);
  const stamp = `Licensed to ${buyerEmail || "user@domain.com"} | Order #${orderId || "DSM-88291-X"} | Unauthorized distribution prohibited`;

  return (
    <section aria-label="Anti-piracy notice" className="mt-5 border-t border-license-border pt-5">
      <div className="flex items-start gap-3">
        <Lock className="mt-0.5 size-4 shrink-0 text-license-highlight" aria-hidden />
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">Dynamic Stamp Security</h3>
          <p className="mt-1 text-xs font-medium text-security-notice">Preview only · not active on downloads</p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            When enabled, assets downloaded from DigiSeller Mart will be embedded with your registered email and Order ID.
          </p>
        </div>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" size="sm" className="mt-2 max-w-full text-license-highlight">
            <FileText aria-hidden /> Preview Watermarking
          </Button>
        </DialogTrigger>
        <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-lg border-license-border bg-license-surface p-5 motion-reduce:animate-none">
          <DialogHeader className="pr-6 text-left">
            <DialogTitle className="flex items-center gap-2 text-base tracking-normal">
              <Lock className="size-4 shrink-0 text-license-highlight" aria-hidden /> Watermark preview
            </DialogTitle>
            <DialogDescription className="text-xs leading-relaxed">
              Sample document · {buyerEmail ? "your registered email" : "sample email"} · {orderId ? "checkout reference, not proof of purchase" : "sample order reference"}. No download has been modified.
            </DialogDescription>
          </DialogHeader>

          <div role="img" aria-label={`Sample watermarked document. Header and footer: ${stamp}`} className="flex min-h-96 flex-col overflow-hidden rounded-sm border border-license-border bg-document-paper text-document-ink">
            <StampBanner stamp={stamp} />
            <div className="flex-1 px-6 py-8 sm:px-10">
              <div className="flex items-center gap-2 text-xs font-semibold text-document-muted"><FileText className="size-4" aria-hidden /> DIGISELLER MART / SAMPLE PDF</div>
              <h4 className="mt-6 break-words font-display text-xl font-bold tracking-normal">{productName}</h4>
              <p className="mt-2 text-xs text-document-muted">Licensed digital asset · Document preview</p>
              <div aria-hidden className="mt-8 space-y-3">
                <div className="h-2 w-full bg-document-rule" />
                <div className="h-2 w-11/12 bg-document-rule" />
                <div className="h-2 w-4/5 bg-document-rule" />
                <div className="mt-6 flex h-20 items-center justify-center border border-document-rule text-xs text-document-muted">Sample document content</div>
                <div className="h-2 w-full bg-document-rule" />
                <div className="h-2 w-3/4 bg-document-rule" />
              </div>
            </div>
            <StampBanner stamp={stamp} />
          </div>

          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-security-notice" aria-hidden />
            Watermarking is not yet connected to file delivery. A visible stamp can discourage sharing but cannot guarantee piracy prevention.
          </p>
        </DialogContent>
      </Dialog>

      <div className="mt-3 flex items-start gap-3">
        <Checkbox id={acknowledgmentId} required checked={acknowledged} onCheckedChange={(value) => onAcknowledgmentChange(value === true)} aria-describedby={noteId} className="mt-0.5" />
        <label htmlFor={acknowledgmentId} className="min-w-0 cursor-pointer text-xs leading-relaxed">
          I agree to {TIER_NAMES[selectedTier]} licensing terms and understand that, when enabled, this file will contain identifying stamps to discourage unauthorized distribution.
        </label>
      </div>
      <p id={noteId} className="mt-2 pl-7 text-[11px] leading-relaxed text-muted-foreground">Required before continuing. Previewing a stamp does not grant license rights.</p>
    </section>
  );
}

function StampBanner({ stamp }: { stamp: string }) {
  return <div className="break-words bg-license-selected px-4 py-3 text-center font-mono text-[10px] leading-relaxed text-license-highlight">{stamp}</div>;
}