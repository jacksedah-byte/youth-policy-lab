import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { ChevronDown, Menu, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/observatory", label: "Observatory" },
  { to: "/policy-tracker", label: "Policy Tracker" },
  { to: "/youth-participation", label: "Youth Participation" },
  { to: "/regional-comparisons", label: "Regional Comparisons" },
  { to: "/research", label: "Research" },
  { to: "/projects", label: "Projects" },
  { to: "/about", label: "About" },
];

/** Wordmark: a small analytical "frame" glyph + two-line wordmark. */
export function Wordmark({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span
        aria-hidden
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-[4px] border",
          light ? "border-white/25 bg-white/5" : "border-forest/25 bg-forest/5",
        )}
      >
        <svg viewBox="0 0 24 24" className="size-4.5" fill="none">
          <rect x="3.5" y="3.5" width="7" height="7" stroke={light ? "#D9C9A7" : "#173C35"} strokeWidth="1.6" />
          <rect x="13.5" y="3.5" width="7" height="7" fill={light ? "#847aa9" : "#625C83"} />
          <rect x="3.5" y="13.5" width="7" height="7" fill={light ? "#527A69" : "#173C35"} />
          <path d="M13.5 17h7M17 13.5v7" stroke={light ? "#F7F6F2" : "#111315"} strokeWidth="1.6" />
        </svg>
      </span>
      <span className="leading-tight">
        <span
          className={cn(
            "block text-[13px] font-semibold tracking-tight",
            light ? "text-paper" : "text-foreground",
          )}
        >
          Youth Policy &amp; Governance Lab
        </span>
        <span
          className={cn(
            "num block text-[9px] tracking-[0.22em] uppercase",
            light ? "text-paper/50" : "text-muted-foreground",
          )}
        >
          Evidence · Participation · Policy
        </span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Wordmark />

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary">
          {NAV_ITEMS.slice(1, 7).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors",
                  isActive
                    ? "bg-forest/8 text-forest"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Search the data"
            onClick={() => navigate("/observatory")}
            className="hidden size-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-sage/50 hover:text-foreground md:inline-flex"
          >
            <Search className="size-4" />
          </button>
          <Button
            asChild
            className="hidden bg-forest text-paper hover:bg-forest-deep sm:inline-flex"
          >
            <Link to="/observatory">Explore the Data</Link>
          </Button>
          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-md border border-border text-foreground xl:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-border bg-paper xl:hidden">
          <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-4 sm:px-6" aria-label="Mobile">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium",
                    isActive ? "bg-forest/8 text-forest" : "text-foreground hover:bg-muted",
                  )
                }
              >
                {item.label}
                <ChevronDown className="size-4 -rotate-90 text-muted-foreground" />
              </NavLink>
            ))}
            <Button
              asChild
              className="mt-2 bg-forest text-paper hover:bg-forest-deep"
              onClick={() => setOpen(false)}
            >
              <Link to="/observatory">Explore the Data</Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="grain bg-forest-deep text-paper">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/60">
              An evidence-led observatory tracking how young people participate in
              policymaking, governance and institutional decision-making across Africa
              and around the world.
            </p>
            <p className="num mt-6 text-[10px] tracking-[0.18em] text-paper/40 uppercase">
              Cartography — Natural Earth · CC-BY 4.0
            </p>
          </div>
          {[
            {
              title: "Data",
              links: [
                ["Observatory", "/observatory"],
                ["Policy Tracker", "/policy-tracker"],
                ["Regional Comparisons", "/regional-comparisons"],
              ],
            },
            {
              title: "Analysis",
              links: [
                ["Youth Participation", "/youth-participation"],
                ["Research", "/research"],
                ["Projects", "/projects"],
              ],
            },
            {
              title: "Lab",
              links: [
                ["About", "/about"],
                ["Methodology", "/about"],
                ["Contact", "/about"],
              ],
            },
          ].map((col) => (
            <div key={col.title}>
              <p className="eyebrow text-sand/80">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <Link
                      to={href}
                      className="text-sm text-paper/65 transition-colors hover:text-paper"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-paper/45">
            © {new Date().getFullYear()} Youth Policy &amp; Governance Lab. Research
            preview — records cite public sources.
          </p>
          <p className="num text-[10px] tracking-[0.18em] text-violet-soft uppercase">
            Where participation meets policy power
          </p>
        </div>
      </div>
    </footer>
  );
}

/** Standard page shell with header + footer around children. */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

/** Editorial page header used on interior pages. */
export function PageIntro({
  eyebrow,
  title,
  lede,
  accent = "violet",
}: {
  eyebrow: string;
  title: string;
  lede: string;
  accent?: "violet" | "sand" | "sage";
}) {
  const accentClass =
    accent === "sand" ? "text-sand" : accent === "sage" ? "text-sage" : "text-violet-soft";
  return (
    <div className="border-b border-border/70 bg-card">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className={cn("eyebrow", accentClass)}>{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-serif-display text-4xl leading-[1.08] tracking-tight text-foreground sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {lede}
        </p>
      </div>
    </div>
  );
}
