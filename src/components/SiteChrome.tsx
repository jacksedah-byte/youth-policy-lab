import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PenSquare,
  Search,
  X,
} from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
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
import { openGlobalSearch } from "@/lib/search-events";
import { useSiteAssets, useSiteContent } from "@/lib/cms";
import { CLUSTERS, PROGRAMMES } from "@/lib/institution";
import { POLICIES } from "@/lib/policies";
import { NewsletterForm } from "@/components/institutional/Kit";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Navigation model                                                    */
/* ------------------------------------------------------------------ */

interface NavGroup {
  label: string;
  to?: string;
  items?: Array<{ to: string; label: string; hint?: string }>;
}

const NAV: NavGroup[] = [
  { label: "Home", to: "/" },
  { label: "About", to: "/about" },
  {
    label: "Research",
    to: "/research",
    items: [
      { to: "/research", label: "Research architecture", hint: "Four clusters, nine programmes" },
      ...CLUSTERS.map((cluster) => ({
        to: `/research/${PROGRAMMES.find((p) => p.clusterId === cluster.id)?.slug ?? ""}`,
        label: cluster.title,
        hint: `${cluster.programmes.length} programmes`,
      })),
      { to: "/methodology", label: "Methodology", hint: "How records are produced" },
    ],
  },
  { label: "Publications", to: "/publications" },
  {
    label: "Observatory",
    to: "/observatory",
    items: [
      { to: "/observatory", label: "Policy Observatory", hint: "Trackers and monitors" },
      { to: "/policy-tracker", label: "Policy tracker", hint: "Frameworks and their stage" },
      { to: "/africa-ai-policy-atlas", label: "Africa AI Policy Atlas", hint: "Flagship intelligence product" },
      { to: "/radar", label: "Policy radar", hint: "Rolling monitor" },
      { to: "/regional-comparisons", label: "Regional comparisons", hint: "Same questions, six regions" },
      { to: "/youth-participation", label: "Youth participation", hint: "Four rungs of influence" },
    ],
  },
  { label: "Projects", to: "/projects" },
  { label: "Events", to: "/events" },
  { label: "Insights", to: "/insights" },
  {
    label: "People",
    to: "/people",
    items: [
      { to: "/people", label: "People directory", hint: "Confirmed appointments" },
      { to: "/partnerships", label: "Partnerships", hint: "How the Lab collaborates" },
      { to: "/policies/governance", label: "Governance", hint: "How the Lab is run" },
    ],
  },
  { label: "Get Involved", to: "/get-involved" },
];

/** Wordmark: CMS-configurable logo image or the built-in analytical frame glyph. */
export function Wordmark({ light = false }: { light?: boolean }) {
  const content = useSiteContent();
  const assets = useSiteAssets();
  return (
    <Link to="/" className="group flex items-center gap-2.5">
      {assets.logoUrl ? (
        <motion.img
          src={assets.logoUrl}
          alt=""
          whileHover={{ rotate: 90 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="size-8 shrink-0 rounded-[4px] object-contain"
        />
      ) : (
        <motion.span
          aria-hidden
          whileHover={{ rotate: 90 }}
          transition={{ duration: 0.4, ease: EASE }}
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-[4px] border",
            light ? "border-white/25 bg-white/5" : "border-violet/30 bg-violet/5",
          )}
        >
          <svg viewBox="0 0 24 24" className="size-4.5" fill="none">
            <rect x="3.5" y="3.5" width="7" height="7" stroke={light ? "#b7a6e3" : "#5b21b6"} strokeWidth="1.6" />
            <rect x="13.5" y="3.5" width="7" height="7" fill="#8b6fd8" />
            <rect x="3.5" y="13.5" width="7" height="7" fill={light ? "#c4b5fd" : "#16161a"} />
            <path d="M13.5 17h7M17 13.5v7" stroke={light ? "#f6f5f9" : "#131316"} strokeWidth="1.6" />
          </svg>
        </motion.span>
      )}
      <span className="leading-tight">
        <span
          className={cn(
            "block max-w-[190px] text-[13px] leading-tight font-semibold tracking-tight",
            light ? "text-paper" : "text-foreground",
          )}
        >
          {content["brand.name"]}
        </span>
        <span
          className={cn(
            "num block text-[9px] tracking-[0.22em] uppercase",
            light ? "text-paper/50" : "text-violet",
          )}
        >
          {content["brand.tagline"]}
        </span>
      </span>
    </Link>
  );
}

/** Thin scroll-progress bar under the header — a quiet, premium touch. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="absolute inset-x-0 bottom-0 h-px origin-left bg-gradient-to-r from-violet via-violet-soft to-transparent"
    />
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading: authLoading, isAuthenticated, user, signOut } = useAuth();
  const access = useQuery(api.content.myAccess, {});
  const content = useSiteContent();

  useEffect(() => setOpen(false), [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  const hasBackOffice = (access?.permissions?.length ?? 0) > 0;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "rounded-md px-2 py-1.5 text-[12.5px] font-medium transition-colors",
      isActive ? "bg-violet/15 text-violet-soft" : "text-paper/75 hover:bg-white/5 hover:text-paper",
    );

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-charcoal text-paper transition-shadow duration-300",
        scrolled ? "border-white/10 shadow-[0_8px_30px_-12px_rgba(11,11,14,0.7)]" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Wordmark light />

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
          {NAV.map((group) =>
            group.items ? (
              <DropdownMenu key={group.label}>
                <DropdownMenuTrigger className="flex items-center gap-0.5 rounded-md px-2 py-1.5 text-[12.5px] font-medium text-paper/75 outline-none transition-colors hover:bg-white/5 hover:text-paper focus-visible:bg-white/5">
                  {group.label}
                  <ChevronDown className="size-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-72 border-border bg-charcoal">
                  {group.items.map((item) => (
                    <DropdownMenuItem key={`${item.to}-${item.label}`} asChild>
                      <Link to={item.to} className="flex cursor-pointer flex-col gap-0.5 py-2.5 focus:bg-white/5">
                        <span className="text-[13px] font-medium text-paper">{item.label}</span>
                        {item.hint && <span className="text-[11px] text-paper/50">{item.hint}</span>}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <NavLink key={group.label} to={group.to ?? "/"} end={group.to === "/"} className={linkClass}>
                {group.label}
              </NavLink>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/search"
            aria-label="Search the platform"
            title="Search (⌘K)"
            onClick={(event) => {
              // The palette is quick; the full search page holds filters.
              if (event.metaKey || event.ctrlKey) {
                event.preventDefault();
                openGlobalSearch();
              }
            }}
            className="hidden size-9 items-center justify-center rounded-md border border-white/15 text-paper/70 transition-colors hover:border-violet-soft/60 hover:text-paper sm:inline-flex"
          >
            <Search className="size-4" />
          </Link>
          <Button
            asChild
            size="sm"
            className="hidden bg-violet text-paper hover:bg-violet-soft lg:inline-flex"
          >
            <Link to="/contact">Contact</Link>
          </Button>

          {authLoading ? (
            <span className="num hidden text-[10px] tracking-[0.14em] text-paper/50 uppercase lg:inline">
              …
            </span>
          ) : isAuthenticated ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="inline-flex h-9 items-center gap-2 rounded-md border border-violet-soft/40 bg-violet/15 px-2.5 text-paper transition-colors hover:bg-violet/25"
                  aria-label="Account menu"
                >
                  <span className="grid size-5 place-items-center rounded-full bg-violet text-[9px] font-bold text-paper uppercase">
                    {(user?.name ?? user?.email ?? "?").slice(0, 1)}
                  </span>
                  <ChevronDown className="hidden size-3.5 sm:inline" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 border-border bg-charcoal">
                <DropdownMenuLabel className="font-normal">
                  <span className="block truncate text-sm font-medium text-paper">
                    {user?.name ?? "Signed in"}
                  </span>
                  {user?.email && (
                    <span className="block truncate text-xs text-paper/50">{user.email}</span>
                  )}
                  {access?.role && (
                    <span className="mt-1 block text-[10px] tracking-wide text-violet-soft uppercase">
                      {access.role.replace(/_/g, " ")}
                    </span>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                {hasBackOffice ? (
                  <DropdownMenuItem asChild>
                    <Link to="/admin" className="flex cursor-pointer items-center gap-2 focus:bg-white/5">
                      <LayoutDashboard className="size-4" />
                      Administration
                    </Link>
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem asChild>
                    <Link to="/dashboard" className="flex cursor-pointer items-center gap-2 focus:bg-white/5">
                      <LayoutDashboard className="size-4" />
                      {content["nav.briefingRoom"]}
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link to="/cms" className="flex cursor-pointer items-center gap-2 focus:bg-white/5">
                    <PenSquare className="size-4" />
                    Content studio
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-red-400 focus:text-red-300">
                  <LogOut className="size-4" />
                  {content["nav.signOut"]}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="hidden border-violet-soft/50 bg-transparent text-paper hover:bg-violet/20 hover:text-paper md:inline-flex"
            >
              <Link to="/auth?returnTo=%2Fadmin">
                <LogIn className="size-4" />
                Sign in
              </Link>
            </Button>
          )}

          <button
            type="button"
            className="inline-flex size-9 items-center justify-center rounded-md border border-white/15 text-paper xl:hidden"
            aria-label={open ? content["nav.menuClose"] : content["nav.menuOpen"]}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-4.5" /> : <Menu className="size-4.5" />}
          </button>
        </div>
      </div>
      <ScrollProgress />

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="max-h-[78vh] overflow-y-auto border-t border-white/10 bg-charcoal xl:hidden"
          >
            <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-4 sm:px-6" aria-label="Mobile">
              {NAV.map((group) => (
                <div key={group.label}>
                  <NavLink
                    to={group.to ?? "/"}
                    end={group.to === "/"}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium",
                        isActive ? "bg-violet/20 text-paper" : "text-paper/80 hover:bg-white/5",
                      )
                    }
                  >
                    {group.label}
                  </NavLink>
                  {group.items && (
                    <div className="mb-1 ml-3 border-l border-white/10 pl-3">
                      {group.items.map((item) => (
                        <Link
                          key={`${item.to}-${item.label}`}
                          to={item.to}
                          className="block rounded px-2 py-1.5 text-[12.5px] text-paper/60 hover:text-paper"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button asChild className="bg-violet text-paper hover:bg-violet-soft">
                  <Link to="/search">Search</Link>
                </Button>
                <Button asChild variant="outline" className="border-violet-soft/50 text-paper hover:bg-violet/20">
                  <Link to="/contact">Contact</Link>
                </Button>
              </div>
              {hasBackOffice && (
                <Link to="/admin" className="mt-2 rounded-md border border-white/10 px-3 py-2 text-center text-xs text-paper/70">
                  Administration
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function SiteFooter() {
  const content = useSiteContent();
  const socialX = content["social.x"];
  const socialLinkedIn = content["social.linkedin"];

  return (
    <footer className="grain bg-forest-deep text-paper">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Wordmark light />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-paper/60">
              {content["brand.footerBlurb"]}
            </p>
            <p className="num mt-4 text-[10px] tracking-[0.2em] text-violet-soft uppercase">
              {content["brand.slogan"]}
            </p>
            <div className="mt-5">
              <p className="eyebrow text-violet-soft">Research updates</p>
              <div className="mt-2 max-w-sm">
                <NewsletterForm source="footer" />
              </div>
            </div>
            {(socialX || socialLinkedIn) && (
              <div className="mt-4 flex gap-3 text-xs text-paper/60">
                {socialX && (
                  <a href={socialX} target="_blank" rel="noreferrer" className="underline">
                    X
                  </a>
                )}
                {socialLinkedIn && (
                  <a href={socialLinkedIn} target="_blank" rel="noreferrer" className="underline">
                    LinkedIn
                  </a>
                )}
              </div>
            )}
          </div>

          {[
            {
              title: "Institution",
              links: [
                ["About the Lab", "/about"],
                ["Research", "/research"],
                ["People", "/people"],
                ["Partnerships", "/partnerships"],
                ["Get involved", "/get-involved"],
                ["Contact", "/contact"],
              ],
            },
            {
              title: "Research & publications",
              links: [
                ["Publications", "/publications"],
                ["Insights", "/insights"],
                ["Projects", "/projects"],
                ["Dialogues & events", "/events"],
                ["Methodology", "/methodology"],
                ["Documents register", "/documents"],
              ],
            },
            {
              title: "Observatory",
              links: [
                ["Policy Observatory", "/observatory"],
                ["Policy tracker", "/policy-tracker"],
                ["Africa AI Policy Atlas", "/africa-ai-policy-atlas"],
                ["Regional comparisons", "/regional-comparisons"],
                ["Youth participation", "/youth-participation"],
                ["Indicators", "/indicators"],
              ],
            },
          ].map((column) => (
            <div key={column.title}>
              <p className="eyebrow text-violet-soft">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map(([label, href]) => (
                  <li key={href}>
                    <Link to={href} className="text-sm text-paper/65 transition-colors hover:text-violet-soft">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="eyebrow text-paper/40">Institutional policies</p>
              <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
                {POLICIES.map((policy) => (
                  <li key={policy.slug}>
                    <Link to={`/policies/${policy.slug}`} className="text-[12px] text-paper/60 hover:text-violet-soft">
                      {policy.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="sm:text-right">
              <p className="eyebrow text-paper/40">Research independence</p>
              <p className="mt-2 max-w-sm text-[12px] leading-relaxed text-paper/55 sm:ml-auto">
                {content["footer.independence"]}
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-2 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-paper/45">
              © {new Date().getFullYear()} {content["brand.name"]}. {content["footer.copyright"]}
            </p>
            <p className="num text-[10px] tracking-[0.18em] text-violet-soft uppercase">
              {content["brand.footerNote"]}
            </p>
          </div>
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
    accent === "sand" ? "text-violet-soft" : accent === "sage" ? "text-sage" : "text-violet-soft";
  return (
    <div className="relative overflow-hidden border-b border-border/70 bg-card">
      <div
        aria-hidden
        className="absolute -top-24 right-[-8%] size-72 rounded-full opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in srgb, var(--violet) 45%, transparent), transparent)",
        }}
      />
      <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className={cn("eyebrow", accentClass)}>{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-serif-display text-4xl leading-[1.08] tracking-tight text-foreground sm:text-5xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">{lede}</p>
      </div>
    </div>
  );
}
