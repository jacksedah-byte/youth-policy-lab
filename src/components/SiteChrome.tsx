import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  ChevronDown,
  FileText,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  PenSquare,
  Search,
  UserRound,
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
import { useIsAdmin, useSiteAssets, useSiteContent } from "@/lib/cms";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", labelKey: "nav.home", end: true },
  { to: "/observatory", labelKey: "nav.observatory" },
  { to: "/policy-tracker", labelKey: "nav.policy-tracker" },
  { to: "/radar", labelKey: "nav.radar" },
  { to: "/youth-participation", labelKey: "nav.youth-participation" },
  { to: "/regional-comparisons", labelKey: "nav.regional-comparisons" },
  { to: "/research", labelKey: "nav.research" },
  { to: "/projects", labelKey: "nav.projects" },
  { to: "/about", labelKey: "nav.about" },
];

const RESOURCES_ITEMS = [
  { to: "/indicators", labelKey: "resources.indicators.label", descKey: "resources.indicators.desc" },
  { to: "/documents", labelKey: "resources.documents.label", descKey: "resources.documents.desc" },
  { to: "/timeline", labelKey: "resources.timeline.label", descKey: "resources.timeline.desc" },
  { to: "/methodology", labelKey: "resources.methodology.label", descKey: "resources.methodology.desc" },
  { to: "/glossary", labelKey: "resources.glossary.label", descKey: "resources.glossary.desc" },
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
            <rect
              x="3.5"
              y="3.5"
              width="7"
              height="7"
              stroke={light ? "#b7a6e3" : "#5b21b6"}
              strokeWidth="1.6"
            />
            <rect x="13.5" y="3.5" width="7" height="7" fill="#8b6fd8" />
            <rect
              x="3.5"
              y="13.5"
              width="7"
              height="7"
              fill={light ? "#c4b5fd" : "#16161a"}
            />
            <path
              d="M13.5 17h7M17 13.5v7"
              stroke={light ? "#f6f5f9" : "#131316"}
              strokeWidth="1.6"
            />
          </svg>
        </motion.span>
      )}
      <span className="leading-tight">
        <span
          className={cn(
            "block text-[13px] font-semibold tracking-tight",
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
  const isAdmin = useIsAdmin();
  const content = useSiteContent();
  // Pages built in the studio are data, so new tabs appear on every route
  // the moment they are saved there.
  const dynamicPages = useQuery(api.cms.pages, {}) ?? [];
  const mainPages = dynamicPages.filter((p) => p.group === "main");
  const resourcePages = dynamicPages.filter((p) => p.group === "resources");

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

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "relative rounded-md px-2 py-1.5 text-[13px] font-medium transition-colors",
      isActive
        ? "bg-violet/10 text-violet"
        : "text-paper/70 hover:bg-white/5 hover:text-paper",
    );

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-charcoal text-paper transition-shadow duration-300",
        scrolled ? "border-white/10 shadow-[0_8px_30px_-12px_rgba(11,11,14,0.7)]" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Wordmark light />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_ITEMS.slice(1, 7).map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {content[item.labelKey]}
            </NavLink>
          ))}
          {mainPages.map((p) => (
            <NavLink
              key={p._id}
              to={`/p/${p.slug}`}
              className={(state) => cn(linkClass(state), "hidden xl:inline-flex")}
            >
              {p.navLabel || p.title}
            </NavLink>
          ))}
          {/* Resources dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger className="rounded-md px-2 py-1.5 text-[13px] font-medium text-paper/70 outline-none transition-colors hover:bg-white/5 hover:text-paper focus-visible:bg-white/5">
              {content["nav.resourcesLabel"]}
              <ChevronDown className="ml-0.5 inline size-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64 border-border bg-charcoal">
              {RESOURCES_ITEMS.map((item) => (
                <DropdownMenuItem key={item.to} asChild>
                  <Link
                    to={item.to}
                    className="flex cursor-pointer flex-col gap-0.5 py-2.5 focus:bg-white/5"
                  >
                    <span className="text-sm font-medium text-paper">{content[item.labelKey]}</span>
                    <span className="text-xs text-paper/50">{content[item.descKey]}</span>
                  </Link>
                </DropdownMenuItem>
              ))}
              {resourcePages.map((p) => (
                <DropdownMenuItem key={p._id} asChild>
                  <Link
                    to={`/p/${p.slug}`}
                    className="flex cursor-pointer flex-col gap-0.5 py-2.5 focus:bg-white/5"
                  >
                    <span className="text-sm font-medium text-paper">{p.navLabel || p.title}</span>
                    {p.lede && <span className="text-xs text-paper/50">{p.lede}</span>}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <NavLink to="/about" className={linkClass}>
            {content["nav.about"]}
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={content["nav.searchAria"]}
            title="Search the Lab (⌘K)"
            onClick={() => {
              setOpen(false);
              openGlobalSearch();
            }}
            className="hidden size-9 items-center justify-center rounded-md border border-white/15 text-paper/70 transition-colors hover:border-violet-soft/60 hover:text-paper md:inline-flex"
          >
            <Search className="size-4" />
          </button>
          <Button
            asChild
            className="hidden bg-violet text-paper hover:bg-violet-soft md:inline-flex"
          >
            <Link to="/observatory">{content["nav.exploreData"]}</Link>
          </Button>

          {/* Auth-aware account menu */}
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
              <DropdownMenuContent align="end" className="w-56 border-border bg-charcoal">
                <DropdownMenuLabel className="font-normal">
                  <span className="block truncate text-sm font-medium text-paper">
                    {user?.name ?? "Signed in"}
                  </span>
                  {user?.email && (
                    <span className="block truncate text-xs text-paper/50">{user.email}</span>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem asChild>
                  <Link
                    to="/dashboard"
                    className="flex cursor-pointer items-center gap-2 focus:bg-white/5"
                  >
                    <LayoutDashboard className="size-4" />
                    {content["nav.briefingRoom"]}
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link
                    to="/briefing"
                    className="flex cursor-pointer items-center gap-2 focus:bg-white/5"
                  >
                    <FileText className="size-4" />
                    Generate briefing
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link
                      to="/cms"
                      className="flex cursor-pointer items-center gap-2 focus:bg-white/5"
                    >
                      <PenSquare className="size-4" />
                      Content studio
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator className="bg-white/10" />
                <DropdownMenuItem
                  onClick={handleSignOut}
                  className="cursor-pointer text-red-400 focus:text-red-300"
                >
                  <LogOut className="size-4" />
                  {content["nav.signOut"]}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              asChild
              variant="outline"
              className="hidden border-violet-soft/50 bg-transparent text-paper hover:bg-violet/20 hover:text-paper md:inline-flex"
            >
              <Link to="/auth?returnTo=%2Fdashboard">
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

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="max-h-[75vh] overflow-y-auto border-t border-white/10 bg-charcoal xl:hidden"
          >
            <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-4 sm:px-6" aria-label="Mobile">
              {NAV_ITEMS.map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.03 * i, duration: 0.25, ease: EASE }}
                >
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        "flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium",
                        isActive ? "bg-violet/20 text-paper" : "text-paper/75 hover:bg-white/5",
                      )
                    }
                  >
                    {content[item.labelKey]}
                    <ChevronDown className="size-4 -rotate-90 text-paper/40" />
                  </NavLink>
                </motion.div>
              ))}
              {mainPages.map((p) => (
                <NavLink
                  key={p._id}
                  to={`/p/${p.slug}`}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium",
                      isActive ? "bg-violet/20 text-paper" : "text-paper/75 hover:bg-white/5",
                    )
                  }
                >
                  {p.navLabel || p.title}
                  <ChevronDown className="size-4 -rotate-90 text-paper/40" />
                </NavLink>
              ))}
              <p className="eyebrow mt-3 px-3 pt-2 text-violet-soft">{content["nav.resourcesLabel"]}</p>
              {RESOURCES_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      "rounded-md px-3 py-2 text-sm text-paper/60 transition-colors hover:bg-white/5 hover:text-paper",
                      isActive && "bg-violet/15 text-paper",
                    )
                  }
                >
                  {content[item.labelKey]}
                </NavLink>
              ))}
              {resourcePages.map((p) => (
                <NavLink
                  key={p._id}
                  to={`/p/${p.slug}`}
                  className={({ isActive }) =>
                    cn(
                      "rounded-md px-3 py-2 text-sm text-paper/60 transition-colors hover:bg-white/5 hover:text-paper",
                      isActive && "bg-violet/15 text-paper",
                    )
                  }
                >
                  {p.navLabel || p.title}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openGlobalSearch();
                }}
                className="mt-2 flex items-center gap-2 rounded-md border border-white/10 px-3 py-2.5 text-sm text-paper/60 transition-colors hover:bg-white/5 hover:text-paper"
              >
                <Search className="size-4" />
                {content["nav.searchAria"]}
              </button>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Button
                  asChild
                  className="bg-violet text-paper hover:bg-violet-soft"
                  onClick={() => setOpen(false)}
                >
                  <Link to="/observatory">{content["nav.exploreData"]}</Link>
                </Button>
                {isAuthenticated ? (
                  <Button
                    asChild
                    variant="outline"
                    className="border-violet-soft/50 text-paper hover:bg-violet/20"
                    onClick={() => setOpen(false)}
                  >
                    <Link to="/dashboard">{content["nav.briefingRoom"]}</Link>
                  </Button>
                ) : (
                  <Button
                    asChild
                    variant="outline"
                    className="border-violet-soft/50 text-paper hover:bg-violet/20"
                    onClick={() => setOpen(false)}
                  >
                    <Link to="/auth?returnTo=%2Fdashboard">{content["nav.signIn"]}</Link>
                  </Button>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function SiteFooter() {
  const content = useSiteContent();
  return (
    <footer className="grain bg-forest-deep text-paper">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Wordmark light />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/60">
              {content["brand.footerBlurb"]}
            </p>
            <p className="num mt-6 text-[10px] tracking-[0.18em] text-paper/40 uppercase">
              {content["footer.cartography"]}
            </p>
          </div>
          {[
            {
              titleKey: "footer.col1.title",
              linkKeys: [
                ["footer.col1.l1", "/observatory"],
                ["footer.col1.l2", "/policy-tracker"],
                ["footer.col1.l3", "/radar"],
                ["footer.col1.l4", "/regional-comparisons"],
                ["footer.col1.l5", "/indicators"],
              ],
            },
            {
              titleKey: "footer.col2.title",
              linkKeys: [
                ["footer.col2.l1", "/youth-participation"],
                ["footer.col2.l2", "/timeline"],
                ["footer.col2.l3", "/research"],
                ["footer.col2.l4", "/projects"],
              ],
            },
            {
              titleKey: "footer.col3.title",
              linkKeys: [
                ["footer.col3.l1", "/about"],
                ["footer.col3.l2", "/methodology"],
                ["footer.col3.l3", "/documents"],
                ["footer.col3.l4", "/glossary"],
                ["footer.col3.l5", "/dashboard"],
              ],
            },
          ].map((col) => (
            <div key={col.titleKey}>
              <p className="eyebrow text-violet-soft">{content[col.titleKey]}</p>
              <ul className="mt-4 space-y-2.5">
                {col.linkKeys.map(([key, href]) => (
                  <li key={href}>
                    <Link
                      to={href}
                      className="text-sm text-paper/65 transition-colors hover:text-violet-soft"
                    >
                      {content[key]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-paper/45">
            © {new Date().getFullYear()} {content["brand.name"]}. {content["footer.copyright"]}
          </p>
          <p className="num text-[10px] tracking-[0.18em] text-violet-soft uppercase">
            {content["brand.footerNote"]}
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
    accent === "sand"
      ? "text-violet-soft"
      : accent === "sage"
        ? "text-sage"
        : "text-violet-soft";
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
