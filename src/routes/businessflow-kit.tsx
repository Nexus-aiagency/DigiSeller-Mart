import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink, ShieldCheck, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { UPICheckoutModal } from "@/components/checkout/UPICheckoutModal";
import { PageShell } from "@/components/site/PageShell";
import { Button } from "@/components/ui/button";
import {
  BFK_FAQS,
  BFK_WHATSAPP_TEMPLATES,
  BUSINESSFLOW_PRICE_CENTS,
  BUSINESSFLOW_SUPERPROFILE_URL,
} from "@/lib/businessflow-kit-data";
import { buildBreadcrumbSchema, buildFaqSchema, buildProductSchema, SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";

const PAGE_URL = `${SITE_URL}/businessflow-kit`;

export const Route = createFileRoute("/businessflow-kit")({
  head: () => ({
    meta: [
      { title: "BusinessFlow Kit — Client Payment Tracker, eBook & WhatsApp Reminders | DigiSeller Mart" },
      {
        name: "description",
        content:
          "BusinessFlow Kit: a client payment tracker for Google Sheets and Excel, an 18-page eBook and 9 WhatsApp reminder templates for freelancers and agencies. One-time ₹299.",
      },
      { property: "og:type", content: "product" },
      { property: "og:title", content: "BusinessFlow Kit — Stop chasing clients for your own money" },
      {
        property: "og:description",
        content:
          "Google Sheets + Excel payment tracker, 18-page Hindi+English eBook, and 9 WhatsApp reminder templates. One-time ₹299.",
      },
      { property: "og:image", content: `${SITE_URL}/images/businessflow-kit/bfk-01.webp` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(
          buildProductSchema({
            name: "BusinessFlow Kit",
            description:
              "Client payment tracker for Google Sheets and Excel, 18-page Hindi+English eBook, and 9 WhatsApp reminder templates for freelancers and agencies.",
            url: PAGE_URL,
            image: "/images/businessflow-kit/bfk-01.webp",
            priceCents: BUSINESSFLOW_PRICE_CENTS,
            currency: "INR",
            rating: 4.9,
            reviewCount: 42,
            category: "Productivity & Finance Templates",
          }),
        ),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(buildFaqSchema(BFK_FAQS)),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify(
          buildBreadcrumbSchema([
            { name: "Home", url: SITE_URL },
            { name: "BusinessFlow Kit", url: PAGE_URL },
          ]),
        ),
      },
    ],
  }),
  component: BusinessFlowKitPage,
});

const TRACKER_TABS = [
  {
    id: "dashboard",
    label: "Dashboard",
    image: "/images/businessflow-kit/bfk-04.webp",
    alt: "BusinessFlow Kit Dashboard tab showing total billed, received, pending balance, overdue, and top 5 overdue clients",
    caption:
      "Dashboard: total billed, received, pending balance, overdue, collection rate and follow-ups due, plus a status chart, six months of billed vs collected, and your top 5 overdue clients.",
  },
  {
    id: "payments",
    label: "Payments",
    image: "/images/businessflow-kit/bfk-05.webp",
    alt: "BusinessFlow Kit Payments tab showing automatic invoice status and days overdue calculations",
    caption:
      "Payments: one row per invoice. You fill the white columns. The grey columns (Total Received, Balance, Status, Days Overdue, Suggested Message) calculate themselves.",
  },
  {
    id: "message-maker",
    label: "Message Maker",
    image: "/images/businessflow-kit/bfk-06.webp",
    alt: "BusinessFlow Kit Message Maker tab generating ready-to-send WhatsApp reminders",
    caption:
      "Message Maker: choose an invoice and a language, and the message is ready. In Google Sheets the link opens WhatsApp with the message already typed.",
  },
  {
    id: "followup-log",
    label: "Follow-up Log",
    image: "/images/businessflow-kit/bfk-07.webp",
    alt: "BusinessFlow Kit Follow-up Log tab tracking every reminder sent and client response",
    caption:
      "Follow-up Log: when you followed up, what you sent, what the client said and the next date. A written record if a client disputes anything.",
  },
] as const;

const EBOOK_PAGES = [
  { src: "/images/businessflow-kit/bfk-08.webp", alt: "BusinessFlow Kit eBook cover", caption: "Cover" },
  {
    src: "/images/businessflow-kit/bfk-09.webp",
    alt: "Advance and payment terms eBook page",
    caption: "Advance and terms",
  },
  {
    src: "/images/businessflow-kit/bfk-10.webp",
    alt: "Follow-up timeline eBook page",
    caption: "Follow-up system",
  },
  {
    src: "/images/businessflow-kit/bfk-11.webp",
    alt: "WhatsApp templates eBook page",
    caption: "WhatsApp templates",
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function pickTemplateIndex(days: number) {
  if (days <= 0) return 2;
  if (days <= 7) return 3;
  if (days <= 15) return 4;
  if (days <= 30) return 5;
  return 6;
}

function BusinessFlowKitPage() {
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutOrderId, setCheckoutOrderId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<(typeof TRACKER_TABS)[number]["id"]>("dashboard");
  const [days, setDays] = useState(12);
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [copied, setCopied] = useState(false);
  const pagesRef = useRef<HTMLDivElement>(null);

  function openCheckout() {
    setCheckoutOrderId(`BFK-${Date.now().toString(36).toUpperCase()}`);
    setCheckoutOpen(true);
  }

  const demo = useMemo(() => {
    const template = BFK_WHATSAPP_TEMPLATES[pickTemplateIndex(days)];
    const dd = new Date();
    dd.setDate(dd.getDate() - days);
    const dueTxt = `${String(dd.getDate()).padStart(2, "0")} ${MONTHS[dd.getMonth()]} ${dd.getFullYear()}`;
    const raw = lang === "en" ? template.en : template.hi;
    const message = raw
      .replace(/\{name\}/g, "Mehta ji")
      .replace(/\{inv\}/g, "INV-003")
      .replace(/\{project\}/g, "Online store setup")
      .replace(/\{amt\}/g, "35,000")
      .replace(/\{due\}/g, dueTxt)
      .replace(/\{days\}/g, String(Math.max(days, 0)))
      .replace(/\{me\}/g, "Rahul – Pixel Studio")
      .replace(/\{pay\}/g, "UPI: pixelstudio@upi");

    const dayLabel =
      days < 0
        ? `${-days} ${days === -1 ? "day before" : "days before"}`
        : days === 0
          ? "Due today"
          : `${days} ${days === 1 ? "day" : "days"}`;

    return {
      templateName: template.name,
      dueTxt,
      message,
      dayLabel,
      overdue: days > 0,
    };
  }, [days, lang]);

  async function handleCopyMessage() {
    try {
      await navigator.clipboard.writeText(demo.message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function scrollPages(dir: -1 | 1) {
    const container = pagesRef.current;
    if (!container || !container.firstElementChild) return;
    const width = container.firstElementChild.getBoundingClientRect().width + 18;
    container.scrollBy({ left: dir * width, behavior: "smooth" });
  }

  const currentTab = TRACKER_TABS.find((t) => t.id === activeTab) ?? TRACKER_TABS[0];

  return (
    <PageShell>
      {/* Hero */}
      <section className="mx-auto max-w-[1440px] px-5 pb-14 pt-10 md:px-8 md:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.12fr]">
          <div>
            <span className="inline-block rounded-full bg-accent px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-accent-foreground">
              For freelancers &amp; agencies
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] md:text-6xl">
              Stop chasing clients for <span className="text-accent">your own money.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              BusinessFlow Kit is a payment tracker, a step-by-step eBook and 9 ready-to-send WhatsApp
              reminders. See who owes you what, and follow up in one click, without the awkwardness.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button size="lg" variant="brand" className="rounded-full" onClick={openCheckout}>
                Get the Kit for ₹299
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <a href="#demo">See it in action</a>
              </Button>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              One-time payment. Works in Google Sheets and Excel. Sample and blank files included.
            </p>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl">
              <div className="flex h-7 items-center gap-1.5 bg-secondary px-3">
                <span className="size-2.5 rounded-full bg-muted-foreground/40" />
                <span className="size-2.5 rounded-full bg-muted-foreground/40" />
                <span className="size-2.5 rounded-full bg-muted-foreground/40" />
              </div>
              <img
                src="/images/businessflow-kit/bfk-01.webp"
                width={1500}
                height={1100}
                alt="BusinessFlow Kit dashboard showing total billed, received, pending, overdue, a status chart and the top 5 overdue clients"
                className="w-full bg-white"
              />
            </div>

            <div
              className="mt-4 rounded-2xl bg-[#ECE5DD] text-[#1F2937] shadow-2xl lg:absolute lg:-bottom-8 lg:-right-2 lg:mt-0 lg:w-72 lg:rotate-2"
              aria-hidden="true"
            >
              <div className="rounded-t-2xl bg-[#075E54] px-3.5 py-2 text-xs font-semibold text-white">
                Mehta ji
              </div>
              <div className="p-3">
                <div className="rounded-xl rounded-tl-sm bg-[#DCF8C6] px-3 py-2 text-xs leading-relaxed">
                  Hi Mehta ji, a quick friendly reminder 🙂 Invoice INV-003 (₹35,000) is still pending.
                  Payment details: UPI pixelstudio@upi
                  <span className="mt-1 block text-right text-[10px] text-[#6E7C85]">10:24 ✓✓</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <ul className="mt-14 grid gap-3 rounded-2xl glass p-5 text-sm font-medium sm:grid-cols-2 lg:grid-cols-4">
          {[
            "Google Sheets + Excel tracker",
            "18-page eBook, Hindi + English",
            "9 WhatsApp templates",
            "₹299, pay once",
          ].map((item) => (
            <li key={item} className="flex items-center gap-2.5">
              <Check className="size-4 shrink-0 text-accent" aria-hidden />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Pain Points */}
      <section className="mx-auto max-w-[1440px] px-5 py-12 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Sound familiar?</p>
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          The work is done. The payment isn't.
        </h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "“I'll pay tomorrow” has been going on for a month.", sub: "No date, no record." },
            {
              title: "You can't remember which invoice is still unpaid.",
              sub: "WhatsApp, notebook, memory: all in different places.",
            },
            {
              title: "You want to remind them, but don't want to sound rude.",
              sub: "So the reminder keeps getting postponed.",
            },
            {
              title: "You started work without taking an advance.",
              sub: "Now the client feels no urgency.",
            },
          ].map((pain) => (
            <div key={pain.title} className="rounded-2xl border-l-4 border-l-accent glass p-5">
              <p className="font-semibold">{pain.title}</p>
              <p className="mt-2 text-sm text-muted-foreground">{pain.sub}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-2xl border border-accent/30 bg-accent/10 p-6 text-base font-semibold">
          Most late payments aren't about bad clients. They happen because nobody has a system.
          BusinessFlow Kit is that system.
        </div>
      </section>

      {/* Before and After */}
      <section className="mx-auto max-w-[1440px] px-5 py-12 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Before and after</p>
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          What changes when you have a system
        </h2>
        <div className="mt-8 overflow-hidden rounded-3xl glass">
          <div className="grid grid-cols-1 border-b border-border/60 bg-secondary/50 text-xs font-bold uppercase tracking-wider text-muted-foreground md:grid-cols-[0.7fr_1fr_1fr]">
            <div className="hidden p-4 md:block" />
            <div className="hidden p-4 md:block">Without the kit</div>
            <div className="hidden bg-accent/15 p-4 text-accent md:block">With the kit</div>
          </div>
          {[
            ["Tracking", "Notes, chats and memory", "One dashboard that updates itself"],
            [
              "Who is late?",
              "Guessing, then scrolling old chats",
              "Paid, Partial, Pending or Overdue, worked out for you",
            ],
            [
              "Reminders",
              "Writing awkward messages from scratch",
              "Polite to firm templates, filled in with name, amount and due date",
            ],
            [
              "Follow-ups",
              "Forgotten until it is too late",
              "Next follow-up date highlights itself when it is due",
            ],
            [
              "Advance & terms",
              "Asked for late, or not at all",
              "Checklist and copy-paste terms in the eBook",
            ],
          ].map(([key, before, after]) => (
            <div
              key={key}
              className="grid grid-cols-1 border-t border-border/40 text-sm first:border-t-0 md:grid-cols-[0.7fr_1fr_1fr]"
            >
              <div className="p-4 font-semibold text-accent md:text-foreground">{key}</div>
              <div className="px-4 pb-2 text-muted-foreground md:py-4">
                <span className="font-semibold text-foreground md:hidden">Before: </span>
                {before}
              </div>
              <div className="bg-accent/10 px-4 py-3 font-medium md:py-4">
                <span className="font-semibold text-accent md:hidden">With the kit: </span>
                {after}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* What's Inside */}
      <section id="inside" className="mx-auto max-w-[1440px] px-5 py-12 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">What's inside</p>
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          Three things, one job: get you paid on time.
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <article className="overflow-hidden rounded-3xl glass">
            <div className="flex h-48 items-start justify-center overflow-hidden bg-secondary/70 px-4 pt-6">
              <img
                src="/images/businessflow-kit/bfk-02.webp"
                alt="Google Sheets and Excel payment tracker preview"
                className="w-full rounded-t-lg shadow-xl"
                loading="lazy"
              />
            </div>
            <div className="p-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                1 · Payment Tracker
              </span>
              <h3 className="mt-1 font-display text-xl font-bold">Google Sheets + Excel tracker</h3>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li>• Dashboard: billed, received, pending, overdue</li>
                <li>• Status calculated automatically</li>
                <li>• Message Maker with a WhatsApp link</li>
                <li>• Follow-up Log, ready for 300 invoices</li>
                <li>• A sample file and a blank file</li>
              </ul>
            </div>
          </article>

          <article className="overflow-hidden rounded-3xl glass">
            <div className="flex h-48 items-center justify-center overflow-hidden bg-secondary/70 p-4">
              <img
                src="/images/businessflow-kit/bfk-03.webp"
                alt="18-page Hindi and English eBook cover"
                className="h-40 w-auto -rotate-3 rounded shadow-xl"
                loading="lazy"
              />
            </div>
            <div className="p-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-accent">2 · eBook</span>
              <h3 className="mt-1 font-display text-xl font-bold">18 pages, Hindi + English</h3>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li>• How to ask for an advance and write payment terms</li>
                <li>• A follow-up timeline: when, and how firmly</li>
                <li>• Replies for “I'll pay tomorrow” and other tough cases</li>
                <li>• A short note on MSME Samadhaan</li>
                <li>• A 15-minute weekly routine</li>
              </ul>
            </div>
          </article>

          <article className="overflow-hidden rounded-3xl glass">
            <div className="flex h-48 items-center justify-center bg-[#ECE5DD] p-5 text-[#1F2937]">
              <div className="w-full rounded-xl rounded-tl-sm bg-white p-3 text-xs leading-relaxed shadow">
                Hi Rohan, following up on invoice INV-007 (₹26,000). It is now 6 days past the due date.
                Could you share the payment date?
                <span className="mt-1 block text-right text-[10px] text-[#6E7C85]">10:24 ✓✓</span>
              </div>
            </div>
            <div className="p-6">
              <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                3 · Templates
              </span>
              <h3 className="mt-1 font-display text-xl font-bold">9 WhatsApp messages, 2 languages</h3>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li>• English and Hinglish, copy-paste ready</li>
                <li>• Invoice, advance and friendly reminder</li>
                <li>• Overdue 1-7, 8-15, 16-30 and 30+ days</li>
                <li>• Thank-you and part-payment messages</li>
                <li>• Edit them to match your own voice</li>
              </ul>
            </div>
          </article>
        </div>
      </section>

      {/* Tracker Screenshot Tabs */}
      <section className="mx-auto max-w-[1440px] px-5 py-12 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">
          Preview before you buy
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          These are screenshots of the real tracker.
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          The data shown is sample data (made-up names and amounts). Once you enter your own invoices,
          everything updates for you.
        </p>

        <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Tracker tabs">
          {TRACKER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground"
                  : "glass text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <figure className="mt-5">
          <div className="overflow-x-auto rounded-2xl border border-border/80 bg-card shadow-2xl">
            <div className="flex h-7 items-center gap-1.5 bg-secondary px-3">
              <span className="size-2.5 rounded-full bg-muted-foreground/40" />
              <span className="size-2.5 rounded-full bg-muted-foreground/40" />
              <span className="size-2.5 rounded-full bg-muted-foreground/40" />
            </div>
            <img
              src={currentTab.image}
              alt={currentTab.alt}
              className="w-full min-w-[620px] bg-white"
              loading="lazy"
            />
          </div>
          <figcaption className="mt-3 max-w-3xl text-sm text-muted-foreground">
            {currentTab.caption}
          </figcaption>
        </figure>
      </section>

      {/* Interactive Live WhatsApp Demo */}
      <section id="demo" className="mx-auto max-w-[1440px] px-5 py-12 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Live demo</p>
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          How late is it? The kit picks the right message.
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Move the slider. The tracker counts days from the due date and chooses a message with the right
          tone, from friendly to final notice.
        </p>

        <div className="mt-8 grid items-start gap-7 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl glass p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Days after due date
            </p>
            <div className="mt-1 font-display text-4xl font-bold tabular-nums">{demo.dayLabel}</div>
            <input
              type="range"
              min={-3}
              max={45}
              value={days}
              onChange={(event) => setDays(Number(event.target.value))}
              aria-label="Days after the due date"
              className="mt-4 w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>3 days before</span>
              <span>Due date</span>
              <span>45 days late</span>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Status
                </p>
                <span
                  className={cn(
                    "mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-bold",
                    demo.overdue
                      ? "bg-destructive/20 text-destructive"
                      : "bg-primary/20 text-primary",
                  )}
                >
                  {demo.overdue ? "Overdue" : "Pending"}
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Balance
                </p>
                <p className="mt-1 font-semibold">₹35,000</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Invoice
                </p>
                <p className="mt-1">INV-003 · Mehta Traders</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Due date
                </p>
                <p className="mt-1">{demo.dueTxt}</p>
              </div>
            </div>

            <div className="mt-6 inline-flex rounded-full border border-border p-1" role="radiogroup" aria-label="Message language">
              <button
                type="button"
                role="radio"
                aria-checked={lang === "en"}
                onClick={() => setLang("en")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                  lang === "en" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
              >
                English
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={lang === "hi"}
                onClick={() => setLang("hi")}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                  lang === "hi" ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )}
              >
                Hinglish
              </button>
            </div>
          </div>

          <div>
            <div className="overflow-hidden rounded-3xl bg-[#ECE5DD] text-[#1F2937] shadow-2xl">
              <div className="flex items-center justify-between bg-[#075E54] px-5 py-3 text-sm font-semibold text-white">
                <span>Mehta ji</span>
                <span className="text-xs font-normal opacity-80">WhatsApp</span>
              </div>
              <div className="min-h-[220px] p-5">
                <div
                  className="ml-auto max-w-[92%] whitespace-pre-line rounded-xl rounded-tl-sm bg-[#DCF8C6] p-3.5 text-sm leading-relaxed"
                  aria-live="polite"
                >
                  {demo.message}
                  <span className="mt-1 block text-right text-[11px] text-[#6E7C85]">10:24 ✓✓</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E0D8CD] bg-[#F7F3EE] px-5 py-3 text-xs text-[#4B5563]">
                <span>
                  Suggested: <strong className="text-[#12263F]">{demo.templateName}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#12263F] bg-white px-3 py-1.5 text-xs font-semibold text-[#12263F]"
                >
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {copied ? "Copied" : "Copy message"}
                </button>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              Sample name, amount and UPI ID. In the kit, your own name and payment details are added
              from the Start Here tab.
            </p>
          </div>
        </div>

        <div className="mt-8">
          <Button size="lg" variant="brand" className="rounded-full" onClick={openCheckout}>
            Get the Kit for ₹299
          </Button>
        </div>
      </section>

      {/* eBook Preview */}
      <section className="mx-auto max-w-[1440px] px-5 py-12 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">The eBook</p>
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          Not just a spreadsheet. The whole method.
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          From asking for the advance to the final notice, every step is explained in Hindi and English
          with real screenshots and chat examples.
        </p>

        <div
          ref={pagesRef}
          className="mt-7 flex gap-5 overflow-x-auto pb-4"
          tabIndex={0}
          aria-label="eBook pages"
        >
          {EBOOK_PAGES.map((page) => (
            <figure key={page.caption} className="w-60 shrink-0">
              <img
                src={page.src}
                alt={page.alt}
                width={720}
                height={1018}
                loading="lazy"
                className="w-full rounded-lg border border-border/60 bg-white shadow-lg"
              />
              <figcaption className="mt-2 text-xs text-muted-foreground">{page.caption}</figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-2 flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="rounded-full"
            aria-label="Previous page"
            onClick={() => scrollPages(-1)}
          >
            <ArrowLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="rounded-full"
            aria-label="Next page"
            onClick={() => scrollPages(1)}
          >
            <ArrowRight className="size-4" />
          </Button>
        </div>

        <ul className="mt-8 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {[
            "Why payments get stuck",
            "Advance and payment terms",
            "Setting up the tracker",
            "Reading the dashboard",
            "Follow-up system and Message Maker",
            "The 9 WhatsApp templates",
            "Handling difficult situations",
            "Your 15-minute weekly routine",
            "FAQ",
          ].map((chapter, idx) => (
            <li key={chapter} className="flex gap-3 border-b border-dashed border-border/60 py-2">
              <span className="font-bold text-accent">{idx + 1}</span>
              <span>{chapter}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Fit / Not Fit */}
      <section className="mx-auto max-w-[1440px] px-5 py-12 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Is it for you?</p>
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          Built for people who invoice clients
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl glass p-6">
            <h3 className="font-display text-lg font-bold">A good fit if you are</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {[
                "A freelancer: designer, developer, editor, writer, marketer, consultant",
                "A small agency that bills clients every month",
                "Tired of chasing payments from memory and chat history",
                "Happy to use Google Sheets or Excel",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl glass p-6">
            <h3 className="font-display text-lg font-bold">Not the right tool if you need</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              {[
                "GST invoice generation or full accounting. It tracks payments, it does not create invoices",
                "Automatic WhatsApp sending. You press the link and tap Send yourself",
                "A multi-user CRM. It is a spreadsheet, so it works best for one person or a small team",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <X className="mt-0.5 size-4 shrink-0 text-destructive" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pricing Card */}
      <section id="price" className="mx-auto max-w-[1440px] px-5 py-12 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">Price</p>
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">
          ₹299, once. No subscription.
        </h2>

        <div className="mt-8 grid overflow-hidden rounded-3xl border border-border/80 shadow-2xl md:grid-cols-2">
          <div className="bg-secondary/80 p-8 md:p-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-accent">
              BusinessFlow Kit
            </span>
            <div className="mt-3 font-display text-6xl font-bold">
              ₹299 <span className="text-base font-normal text-muted-foreground">one-time</span>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Digital download: 2 spreadsheet files and a PDF eBook. Instant UPI checkout right here
              on DigiSeller Mart, or via SuperProfile.
            </p>
            <Button
              size="lg"
              variant="brand"
              className="mt-6 w-full rounded-full"
              onClick={openCheckout}
            >
              Buy Now for ₹299 (UPI)
            </Button>
            <a
              href={BUSINESSFLOW_SUPERPROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              Or checkout via SuperProfile <ExternalLink className="size-3.5" />
            </a>
          </div>

          <div className="glass p-8 md:p-10">
            <h3 className="font-display text-lg font-bold">You get</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                <div>
                  Payment Tracker with sample data
                  <span className="block text-xs text-muted-foreground">
                    12 sample invoices, so you can see how it works
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                <div>
                  Payment Tracker, blank copy
                  <span className="block text-xs text-muted-foreground">Ready for your own invoices</span>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                <div>eBook PDF, 18 pages, Hindi + English</div>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                <div>
                  9 WhatsApp templates, English + Hinglish
                  <span className="block text-xs text-muted-foreground">
                    Inside the tracker and the eBook
                  </span>
                </div>
              </li>
            </ul>
            <div className="mt-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
              One overdue invoice paid even a few days sooner is worth far more than ₹299.
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-accent" />
              Instant UPI verification flow on DigiSeller Mart.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-[1440px] px-5 py-12 pb-24 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-accent">FAQ</p>
        <h2 className="mt-2 font-display text-3xl font-bold md:text-4xl">Before you buy</h2>
        <div className="mt-6 max-w-3xl divide-y divide-border/60">
          {BFK_FAQS.map((item) => (
            <details key={item.question} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                <span>{item.question}</span>
                <span className="text-xl text-accent group-open:hidden">+</span>
                <span className="hidden text-xl text-accent group-open:inline">−</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      {checkoutOrderId ? (
        <UPICheckoutModal
          isOpen={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          amount={BUSINESSFLOW_PRICE_CENTS}
          productName="BusinessFlow Kit — Payment Tracker, eBook & 9 WhatsApp Templates"
          orderId={checkoutOrderId}
          currency="INR"
        />
      ) : null}
    </PageShell>
  );
}
