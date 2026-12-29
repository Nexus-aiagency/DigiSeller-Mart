import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";

const columns = [
  {
    title: "Marketplace",
    links: [
      { label: "Discover", to: "/discover" },
      { label: "Categories", to: "/categories" },
      { label: "BusinessFlow Kit", to: "/businessflow-kit" },
    ],
  },
  {
    title: "Creators",
    links: [
      { label: "Become a Seller", to: "/sell" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/about" },
      { label: "FAQ", to: "/faq" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="relative z-10 border-t border-border/60">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-12 md:flex-row md:justify-between md:px-8">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm text-muted-foreground">
            Your Digital Products. Your Store. Your Growth.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Built for creators worldwide, with INR-first checkout for India.
          </p>
        </div>
        <div className="flex gap-12">
          {columns.map((column) => (
            <div key={column.title}>
              <p className="font-display text-sm font-semibold">{column.title}</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="transition-colors hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-[1440px] border-t border-border/60 px-5 py-6 text-xs text-muted-foreground md:px-8">
        © {new Date().getFullYear()} DigiSeller Mart
      </div>
    </footer>
  );
}
