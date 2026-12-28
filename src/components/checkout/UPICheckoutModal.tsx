import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Loader2,
  QrCode,
  ShieldCheck,
  Smartphone,
  Timer,
  X,
} from "lucide-react";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface UPICheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Amount in integer minor units (paise/cents). */
  amount: number;
  productName: string;
  orderId: string;
  currency?: string;
}

const SESSION_SECONDS = 5 * 60;
const PAYEE_VPA = "digiseller@upibank";
const PAYEE_NAME = "DigiSellerMart";

type Tab = "app" | "qr";
type VerifyState = "idle" | "verifying" | "success";

function buildUpiUri(amount: number, orderId: string, currency: string): string {
  const rupees = (amount / 100).toFixed(2);
  const params = new URLSearchParams({
    pa: PAYEE_VPA,
    pn: PAYEE_NAME,
    am: rupees,
    tr: orderId,
    cu: currency === "INR" ? "INR" : currency,
  });
  return `upi://pay?${params.toString()}`;
}

const UPI_APPS = [
  { name: "GPay", color: "bg-primary/15 text-primary" },
  { name: "PhonePe", color: "bg-accent/15 text-accent" },
  { name: "Paytm", color: "bg-secondary text-foreground" },
] as const;

export function UPICheckoutModal({
  isOpen,
  onClose,
  amount,
  productName,
  orderId,
  currency = "INR",
}: UPICheckoutModalProps) {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>("qr");
  const [secondsLeft, setSecondsLeft] = useState(SESSION_SECONDS);
  const [verifyState, setVerifyState] = useState<VerifyState>("idle");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  const upiUri = useMemo(() => buildUpiUri(amount, orderId, currency), [amount, orderId, currency]);
  const expired = secondsLeft <= 0;

  // Reset state each time the modal opens; default tab by form factor.
  useEffect(() => {
    if (!isOpen) return;
    setSecondsLeft(SESSION_SECONDS);
    setVerifyState("idle");
    setCopied(false);
    setTab(window.matchMedia("(pointer: coarse)").matches ? "app" : "qr");
    closeRef.current?.focus();
  }, [isOpen]);

  // Countdown timer.
  useEffect(() => {
    if (!isOpen || expired || verifyState === "success") return;
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [isOpen, expired, verifyState]);

  // Generate the QR code client-side.
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    QRCode.toDataURL(upiUri, { width: 320, margin: 1, color: { dark: "#0f172a", light: "#ffffff" } })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, upiUri]);

  // ESC to close + body scroll lock.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && verifyState !== "success") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose, verifyState]);

  const handleVerify = useCallback(() => {
    if (verifyState !== "idle" || expired) return;
    setVerifyState("verifying");
    window.setTimeout(() => {
      setVerifyState("success");
      window.setTimeout(() => {
        onClose();
        void navigate({ to: "/order-success", search: { orderId } });
      }, 1500);
    }, 900);
  }, [verifyState, expired, navigate, orderId, onClose]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(upiUri);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [upiUri]);

  if (!isOpen) return null;

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`UPI checkout for ${productName}`}
    >
      <button
        type="button"
        aria-label="Close checkout"
        onClick={() => verifyState !== "success" && onClose()}
        className="absolute inset-0 bg-background/70 backdrop-blur-md"
      />

      <div className="relative w-full max-w-md rounded-3xl glass-strong p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">UPI Checkout</p>
            <h2 className="mt-1 font-display text-xl font-bold">{productName}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Order <span className="font-mono text-foreground">{orderId}</span>
            </p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-secondary px-4 py-3">
          <span className="text-sm text-muted-foreground">Amount payable</span>
          <span className="font-display text-2xl font-bold" data-testid="upi-amount">
            {formatMoney(amount, currency)}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 rounded-full bg-secondary p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "app"}
            onClick={() => setTab("app")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition",
              tab === "app" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Smartphone className="size-4" /> UPI App
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "qr"}
            onClick={() => setTab("qr")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition",
              tab === "qr" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <QrCode className="size-4" /> Scan QR
          </button>
        </div>

        <div className="mt-5">
          {tab === "qr" ? (
            <div className="flex flex-col items-center">
              <div className="rounded-2xl bg-white p-3">
                {qrDataUrl ? (
                  <img src={qrDataUrl} alt={`UPI QR code for ${PAYEE_VPA}`} className="size-48" />
                ) : (
                  <div className="flex size-48 items-center justify-center">
                    <Loader2 className="size-6 animate-spin text-slate-400" />
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"
              >
                {copied ? <Check className="size-3.5 text-primary" /> : <Copy className="size-3.5" />}
                {copied ? "UPI link copied" : `Pay to ${PAYEE_VPA}`}
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {UPI_APPS.map((app) => (
                <a
                  key={app.name}
                  href={upiUri}
                  className="flex items-center gap-3 rounded-2xl glass px-4 py-3 transition hover:border-primary/50"
                >
                  <span className={cn("flex size-9 items-center justify-center rounded-full text-xs font-bold", app.color)}>
                    {app.name.slice(0, 2)}
                  </span>
                  <span className="text-sm font-semibold">Pay with {app.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">Opens app</span>
                </a>
              ))}
              <p className="pt-1 text-center text-xs text-muted-foreground">
                Deep links work on mobile devices with a UPI app installed.
              </p>
            </div>
          )}
        </div>

        <div
          className={cn(
            "mt-5 flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold",
            expired ? "bg-destructive/15 text-destructive" : "bg-secondary text-foreground",
          )}
          aria-live="polite"
        >
          <Timer className="size-4" />
          {expired ? "Session expired — close and try again" : `Expires in ${mm}:${ss}`}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground" aria-live="polite">
          {verifyState === "idle" ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              Awaiting UPI payment confirmation...
            </>
          ) : verifyState === "verifying" ? (
            <>
              <Loader2 className="size-3.5 animate-spin text-primary" />
              Verifying with your bank...
            </>
          ) : (
            <>
              <ShieldCheck className="size-3.5 text-primary" />
              Payment confirmed — redirecting...
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleVerify}
          disabled={verifyState !== "idle" || expired}
          className={cn(
            "mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition",
            "hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60",
          )}
        >
          {verifyState === "success" ? (
            <span className="relative flex size-5 items-center justify-center">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary-foreground/40" />
              <Check className="size-5" />
            </span>
          ) : verifyState === "verifying" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : null}
          {verifyState === "success" ? "Payment Verified" : verifyState === "verifying" ? "Verifying..." : "Verify Payment"}
        </button>

        <p className="mt-3 text-center text-[11px] leading-relaxed text-muted-foreground">
          Demo checkout — no real money moves. Live payments will be confirmed by the payment
          gateway webhook before any order is marked paid.
        </p>
      </div>
    </div>
  );
}
