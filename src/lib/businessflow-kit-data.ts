import type { MarketProduct } from "@/lib/marketplace.functions";

export const BUSINESSFLOW_SUPERPROFILE_URL = "https://superprofile.bio/vp/businessflow-kit";
export const BUSINESSFLOW_PRICE_CENTS = 29900; // ₹299.00

export const businessFlowKitProduct: MarketProduct = {
  id: "flagship-businessflow-kit",
  slug: "businessflow-kit",
  name: "BusinessFlow Kit — Client Payment Tracker, eBook & 9 WhatsApp Templates",
  tagline:
    "Stop chasing clients for your own money. Google Sheets + Excel tracker, 18-page Hindi+English eBook, and 9 WhatsApp reminder templates.",
  description:
    "BusinessFlow Kit is a complete payment follow-up system for freelancers and agencies in India. Includes a sample & blank Google Sheets/Excel tracker for up to 300 invoices, an 18-page Hindi+English eBook, and 9 copy-paste WhatsApp reminders in English and Hinglish.",
  type: "template",
  price_cents: BUSINESSFLOW_PRICE_CENTS,
  compare_at_cents: 59900,
  currency: "INR",
  thumbnail_url: "/images/businessflow-kit/bfk-01.webp",
  gallery_urls: [
    "/images/businessflow-kit/bfk-04.webp",
    "/images/businessflow-kit/bfk-05.webp",
    "/images/businessflow-kit/bfk-06.webp",
    "/images/businessflow-kit/bfk-07.webp",
  ],
  tags: ["Payment Tracker", "Google Sheets", "Excel", "Freelancer", "WhatsApp Templates"],
  file_formats: ["XLSX", "Google Sheets", "PDF"],
  license: "Personal / Business Use",
  license_terms: "Licensed for use in your own freelance business or agency. Not for resale or redistribution.",
  whats_included: [
    "Payment Tracker (Google Sheets + Excel) with 12 sample invoices",
    "Blank Payment Tracker ready for 300 invoices",
    "18-page eBook PDF (Hindi + English)",
    "9 WhatsApp reminder templates (English + Hinglish)",
  ],
  version: "1.0",
  rating: 4.9,
  review_count: 42,
  sales_count: 180,
  is_featured: true,
  published_at: "2026-01-01T00:00:00Z",
  creator: {
    id: "digiseller-official",
    handle: "digisellermart",
    store_name: "DigiSeller Mart",
    tagline: "Practical digital tools for Indian creators & freelancers",
    avatar_url: null,
    is_verified: true,
    country: "India",
  },
  category: { id: "productivity", slug: "productivity", name: "Productivity" },
};

export const BFK_WHATSAPP_TEMPLATES = [
  {
    name: "Invoice sent",
    hi: "Hi {name}, umeed hai aap theek honge! 😊 {project} ka invoice {inv} bhej diya hai.\nAmount: ₹{amt}\nDue date: {due}\nPayment details: {pay}\nPayment ho jaye to please confirm kar dijiye. Dhanyavaad! – {me}",
    en: "Hi {name}, hope you're doing well! 😊 Sharing invoice {inv} for {project}.\nAmount: ₹{amt}\nDue date: {due}\nPayment details: {pay}\nPlease confirm once paid. Thank you! – {me}",
  },
  {
    name: "Advance request",
    hi: "Hi {name}, {project} ke liye humein chunne ka shukriya! 🙏 Kaam shuru karne ke liye advance payment lete hain.\nAdvance: ₹{amt}\nPayment details: {pay}\nAdvance milte hi hum kaam start kar denge. – {me}",
    en: "Hi {name}, thank you for choosing us for {project}! 🙏 To start the work we collect an advance.\nAdvance due: ₹{amt}\nPayment details: {pay}\nWe will begin as soon as the advance is received. – {me}",
  },
  {
    name: "Friendly reminder (before due date)",
    hi: "Hi {name}, ek chhota sa friendly reminder 🙂 {project} ka invoice {inv} (₹{amt}) {due} ko due hai.\nPayment details: {pay}\nKoi help chahiye ho to bata dijiye. Shukriya! – {me}",
    en: "Hi {name}, a quick friendly reminder 🙂 Invoice {inv} ({project}) of ₹{amt} is due on {due}.\nPayment details: {pay}\nLet me know if you need anything from my side. Thanks! – {me}",
  },
  {
    name: "Just overdue (1-7 days)",
    hi: "Hi {name}, umeed hai sab theek hai. {project} ka invoice {inv} (₹{amt}) {due} ko due tha. Shayad dhyan se nikal gaya ho – kya aap aaj payment kar sakte hain?\nPayment details: {pay}\nShukriya! – {me}",
    en: "Hi {name}, hope you're well. Invoice {inv} for {project} (₹{amt}) was due on {due}. It may have slipped through – could you please arrange the payment today?\nPayment details: {pay}\nThank you! – {me}",
  },
  {
    name: "Second reminder (8-15 days)",
    hi: "Hi {name}, invoice {inv} (₹{amt}) ka follow-up. Due date {due} se ab {days} din ho gaye hain. Please payment ki date bata dijiye, ya payment hone par screenshot bhej dijiye.\nPayment details: {pay}\nAapki madad ke liye shukriya. – {me}",
    en: "Hi {name}, following up on invoice {inv} (₹{amt}). It is now {days} days past the due date of {due}. Could you please share the payment date, or a screenshot once it's done?\nPayment details: {pay}\nAppreciate your help. – {me}",
  },
  {
    name: "Firm reminder (16-30 days)",
    hi: "Hi {name}, invoice {inv} (₹{amt}) ko {days} din se zyada ho gaye hain. Please 2 din ke andar payment clear kar dijiye, ya aaj hi ek pakki date bata dijiye.\nPayment details: {pay}\nShukriya. – {me}",
    en: "Hi {name}, invoice {inv} (₹{amt}) is now {days} days overdue. Kindly clear the payment within 2 days, or let me know a firm date today so I can plan accordingly.\nPayment details: {pay}\nThank you. – {me}",
  },
  {
    name: "Final notice (30+ days)",
    hi: "Dear {name}, invoice {inv} (₹{amt}) {days} din se overdue hai. Yeh final reminder hai. 48 ghante mein payment ya pakki date na milne par humein chal raha kaam aur delivery rokni padegi.\nPayment details: {pay}\nHum chahte hain ki yeh aaram se solve ho jaye. – {me}",
    en: "Dear {name}, this is a final reminder for invoice {inv} (₹{amt}), overdue by {days} days. If we don't receive the payment or a confirmed date within 48 hours, we will have to pause all ongoing work and deliveries.\nPayment details: {pay}\nWe would much prefer to resolve this smoothly. – {me}",
  },
  {
    name: "Thank you (payment received)",
    hi: "Hi {name}, invoice {inv} (₹{amt}) ki payment mil gayi – bahut shukriya! 🙏 {project} par aapke saath kaam karke achha laga. Agli baar phir saath kaam karenge. – {me}",
    en: "Hi {name}, payment received for invoice {inv} (₹{amt}) – thank you so much! 🙏 It was a pleasure working with you on {project}. Looking forward to working together again. – {me}",
  },
  {
    name: "Part payment received",
    hi: "Hi {name}, invoice {inv} ke against ₹{recd} mil gaye – shukriya! 🙏 Baaki balance ₹{amt} hai, due date {due}.\nPayment details: {pay}\n– {me}",
    en: "Hi {name}, we've received ₹{recd} against invoice {inv} – thank you! 🙏 The remaining balance is ₹{amt}, due on {due}.\nPayment details: {pay}\n– {me}",
  },
] as const;

export const BFK_FAQS = [
  {
    question: "Does it work in Google Sheets?",
    answer:
      "Yes. Upload the file to Google Drive, right-click it, choose Open with → Google Sheets, then File → Save as Google Sheets. It also opens directly in Excel.",
  },
  {
    question: "Does it send WhatsApp messages automatically?",
    answer:
      "No. Message Maker prepares the message and gives you a link. In Google Sheets the link opens WhatsApp with the message already typed, and you tap Send. In Excel, a long message may open only the chat, so you copy and paste it.",
  },
  {
    question: "How many invoices can I track?",
    answer:
      "The formulas are ready for 300 invoices. Starting a fresh copy each financial year keeps things simple.",
  },
  {
    question: "Does it create GST invoices?",
    answer:
      "No. It tracks payments: what you billed, what came in, what is pending and who is late. Create your invoices in the tool you already use. Enter amounts with or without GST, as you prefer.",
  },
  {
    question: "Can I use it on my phone?",
    answer:
      "The file opens in the Google Sheets app. Entering invoices and reading the dashboard is easiest on a laptop.",
  },
  {
    question: "What is the difference between the sample and blank files?",
    answer:
      "The sample file has 12 made-up invoices so you can see every feature working. The blank file is the same tracker, empty, ready for your own data.",
  },
  {
    question: "Which languages are the eBook and templates in?",
    answer:
      "The eBook is in Hindi (Devanagari) with English terms. The 9 templates come in English and in Hinglish, which is Hindi written in English letters.",
  },
  {
    question: "Can I resell or share it?",
    answer: "No. The kit is licensed for use in your own business only.",
  },
];
