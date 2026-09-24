import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { ChevronDown, LogIn, LogOut, Menu, Search, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/observatory", label: "Observatory" },
  { to: "/policy-tracker", label: "Policy Tracker" },
  { to: "/radar", label: "Radar" },
  { to: "/youth-participation", label: "Youth Participation" },
  { to: "/regional-comparisons", label: "Regional Comparisons" },
  { to: "/research", label: "Research" },
  { to: "/projects", label: "Projects" },
  { to: "/about", label: "About" },
];

const RESOURCES_ITEMS = [
  { to: "/indicators", label: "Indicators", desc: "Numbers with provenance attached" },
  { to: "/documents", label: "Documents", desc: "The full source register" },
  { to: "/timeline", label: "Chronology", desc: "50 years of institutional design" },
  { to: "/methodology", label: "Methodology", desc: "How records earn their place" },
  { to: "/glossary", label: "Glossary", desc: "Terms, defined before use" },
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
  const { isLoading: authLoading, isAuthenticated, user, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Wordmark />        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_ITEMS.slice(1, 7).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
cn(
                  "rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors",
                  isActive
                    ? "bg-forest/8 text-forest"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          {/* Resources dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-md px-2 py-1.5 text-[13px] font-medium text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted">
              Resources
              <ChevronDown className="ml-0.5 inline size-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              {RESOURCES_ITEMS.map((item) => (
                <DropdownMenuItem key={item.to} asChild>
                  <Link to={item.to} className="flex cursor-pointer flex-col gap-0.5 py-2.5">
                    <span className="text-sm font-medium text-foreground">{item.label}</span>
                    <span className="text-xs text-muted-foreground">{item.desc}</span>
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <NavLink
            to="/about"
            className={({ isActive }) =>
cn(
                "rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors",
                isActive
                  ? "bg-forest/8 text-forest"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )
            }
          >
            About
          </NavLink>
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
            className="hidden bg-forest text-paper hover:bg-forest-deep md:inline-flex"
          >
            <Link to="/observatory">Explore the Data</Link>
          </Button>

          {/* Auth-aware account menu */}
          {authLoading ? (
            <span className="num hidden text-[10px] tracking-[0.14em] text-muted-foreground uppercase lg:inline">
              …
            </span>
          ) : isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-forest/20 bg-forest/5 px-2.5 text-forest transition-colors hover:bg-forest/10"
                  aria-label="Account menu"
                >
                  <span className="grid size-5 place-items-center rounded-full bg-forest text-[9px] font-bold text-paper uppercase">
                    {(user?.name ?? user?.email ?? "?").slice(0, 1)}
                  </span>
                  <ChevronDown className="hidden size-3.5 sm:inline" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <span className="block truncate text-sm font-medium text-foreground">
                    {user?.name ?? "Signed in"}
                  </span>
                  {user?.email && (
                    <span className="block truncate text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/dashboard" className="flex cursor-pointer items-center gap-2">
                    <UserRound className="size-4" />
                    Briefing room
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="size-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              asChild
              variant="outline"
              className="hidden border-forest/30 text-forest hover:bg-forest/5 hover:text-forest md:inline-flex"
            >
              <Link to="/auth?returnTo=%2Fdashboard">
                <LogIn className="size-4" />
                Sign in
              </Link>
            </Button>
          )}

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
        <div className="max-h-[75vh] overflow-y-auto border-t border-border bg-paper xl:hidden">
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
            <p className="eyebrow mt-3 px-3 pt-2 text-violet-soft">Resources</p>
            {RESOURCES_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    isActive && "bg-forest/8 text-forest",
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button
                asChild
                className="bg-forest text-paper hover:bg-forest-deep"
                onClick={() => setOpen(false)}
              >
                <Link to="/observatory">Explore the Data</Link>
              </Button>
              {isAuthenticated ? (
                <Button
                  asChild
                  variant="outline"
                  className="border-forest/30 text-forest hover:bg-forest/5 hover:text-forest"
                  onClick={() => setOpen(false)}
                >
                  <Link to="/dashboard">Briefing room</Link>
                </Button>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  className="border-forest/30 text-forest hover:bg-forest/5 hover:text-forest"
                  onClick={() => setOpen(false)}
                >
                  <Link to="/auth?returnTo=%2Fdashboard">Sign in</Link>
                </Button>
              )}
            </div>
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
                ["Policy Radar", "/radar"],
                ["Regional Comparisons", "/regional-comparisons"],
                ["Indicators", "/indicators"],
              ],
            },
            {
              title: "Analysis",
              links: [
                ["Youth Participation", "/youth-participation"],
                ["Chronology", "/timeline"],
                ["Research", "/research"],
                ["Projects", "/projects"],
              ],
            },
            {
              title: "Lab",
              links: [
                ["About", "/about"],
                ["Methodology", "/methodology"],
                ["Documents register", "/documents"],
                ["Glossary", "/glossary"],
                ["Briefing room", "/dashboard"],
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
