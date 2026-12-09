import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import { EASE } from "@/lib/motion";
import { EVENT } from "@/lib/dialogues/content";

const PRIMARY = [
  { to: "/dialogues/about", label: "About" },
  { to: "/dialogues/programme", label: "Programme" },
  { to: "/dialogues/speakers", label: "Speakers" },
  { to: "/dialogues/themes", label: "Themes" },
];

const MORE = [
  { to: "/dialogues/participants", label: "Participants" },
  { to: "/dialogues/partnerships", label: "Partnerships" },
  { to: "/dialogues/resources", label: "Resources" },
  { to: "/dialogues/news", label: "News & Insights" },
  { to: "/dialogues/contact", label: "Contact" },
];

/** Event mark: two arcs of dialogue meeting a square frame. */
export function KpdMark({ tone = "navy", size = 36 }: { tone?: "navy" | "light"; size?: number }) {
  const stroke = tone === "light" ? "#FAF6F0" : "#172C42";
  const accent = "#33CC7A";
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden className="shrink-0">
      <rect x="1" y="1" width="38" height="38" stroke={stroke} strokeOpacity="0.28" />
      <path d="M8 26c0-6.6 5.4-12 12-12s12 5.4 12 12" stroke={stroke} strokeWidth="1.6" />
      <path d="M13 28c0-3.9 3.1-7 7-7s7 3.1 7 7" stroke={accent} strokeWidth="1.6" />
      <path d="M19 11v18" stroke={stroke} strokeOpacity="0.25" />
      <rect x="17.5" y="25" width="5" height="5" fill={accent} />
    </svg>
  );
}

export function KpdBrand({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link to="/dialogues" className="group flex items-center gap-3">
      <KpdMark tone={light ? "light" : "navy"} size={compact ? 30 : 36} />
      <span className="leading-tight">
        <span
          className={cn(
            "kpd-display block text-[13px] font-semibold tracking-[0.02em] sm:text-[15px]",
            light ? "text-[#FAF6F0]" : "text-[#172C42]",
          )}
        >
          KENYA POLICY DIALOGUES
        </span>
        <span
          className={cn(
            "kpd-display mt-0.5 block text-[8.5px] font-medium tracking-[0.22em] uppercase",
            light ? "text-[#FAF6F0]/60" : "text-[#1A8F52]",
          )}
        >
          {compact ? EVENT.organiserShort : `Edition ${EVENT.edition} · ${EVENT.organiserShort}`}
        </span>
      </span>
    </Link>
  );
}

export function KpdHeader() {
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const edition = useQuery(api.dialogues.edition, {});

  useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const regLabel = edition?.registrationOpen === false ? "Registration closed" : "Register interest";

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-[#FAF6F0]/95 backdrop-blur transition-all duration-300",
        scrolled ? "border-[#172C42]/14 shadow-[0_10px_30px_-24px_rgba(23,44,66,0.55)]" : "border-transparent",
      )}
    >
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className={cn("transition-all", scrolled ? "py-2.5" : "py-4")}>
          <KpdBrand compact={scrolled} />
        </div>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Kenya Policy Dialogues">
          {PRIMARY.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cn(
                  "kpd-display rounded-sm px-2.5 py-2 text-[12.5px] font-medium transition-colors",
                  isActive
                    ? "text-[#1A8F52]"
                    : "text-[#172C42]/72 hover:bg-[#172C42]/5 hover:text-[#172C42]",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              className="kpd-display flex items-center gap-1 rounded-sm px-2.5 py-2 text-[12.5px] font-medium text-[#172C42]/72 transition-colors hover:bg-[#172C42]/5 hover:text-[#172C42]"
            >
              More
              <ChevronDown className={cn("size-3 transition-transform", moreOpen && "rotate-180")} />
            </button>
            <AnimatePresence>
              {moreOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: EASE }}
                  className="absolute right-0 top-full mt-1 w-60 border border-[#172C42]/12 bg-white p-1.5 shadow-[0_18px_45px_-30px_rgba(23,44,66,0.5)]"
                >
                  {MORE.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="block px-3 py-2 text-[13px] text-[#172C42]/78 transition-colors hover:bg-[#172C42]/5 hover:text-[#172C42]"
                    >
                      {item.label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/dialogues/partnerships#enquiry"
            className="kpd-display hidden text-[12px] font-semibold text-[#172C42] underline decoration-[#1A8F52] decoration-2 underline-offset-4 transition-colors hover:text-[#1A8F52] xl:inline"
          >
            Become a partner
          </Link>
          <Link
            to="/dialogues/register"
            className="kpd-display group hidden items-center gap-1.5 bg-[#172C42] px-4 py-2.5 text-[12px] font-semibold text-[#FAF6F0] transition-colors hover:bg-[#1A8F52] sm:inline-flex"
          >
            {regLabel}
            <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-9 place-items-center border border-[#172C42]/20 text-[#172C42] lg:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="max-h-[78vh] overflow-y-auto border-t border-[#172C42]/12 bg-[#FAF6F0] lg:hidden"
          >
            <nav className="mx-auto grid max-w-[1240px] gap-0.5 px-4 py-4 sm:px-6" aria-label="Mobile">
              {[{ to: "/dialogues", label: "Home" }, ...PRIMARY, ...MORE].map((item, i) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.02, duration: 0.2, ease: EASE }}
                >
                  <NavLink
                    to={item.to}
                    end={item.to === "/dialogues"}
                    className={({ isActive }) =>
                      cn(
                        "kpd-display flex items-center justify-between border-b border-[#172C42]/8 px-1 py-3 text-[14px]",
                        isActive ? "text-[#1A8F52]" : "text-[#172C42]/80",
                      )
                    }
                  >
                    {item.label}
                    <ArrowUpRight className="size-3.5 opacity-40" />
                  </NavLink>
                </motion.div>
              ))}
              <div className="mt-4 grid gap-2">
                <Link
                  to="/dialogues/register"
                  className="kpd-display bg-[#172C42] px-4 py-3 text-center text-[13px] font-semibold text-[#FAF6F0]"
                >
                  {regLabel}
                </Link>
                <Link
                  to="/dialogues/partnerships#enquiry"
                  className="kpd-display border border-[#172C42]/25 px-4 py-3 text-center text-[13px] font-semibold text-[#172C42]"
                >
                  Become a partner
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function KpdFooter() {
  const columns = [
    {
      title: "The dialogue",
      links: [
        { to: "/dialogues/about", label: "About the dialogue" },
        { to: "/dialogues/themes", label: "Thematic tracks" },
        { to: "/dialogues/programme", label: "Programme" },
        { to: "/dialogues/speakers", label: "Speakers" },
      ],
    },
    {
      title: "Participate",
      links: [
        { to: "/dialogues/register", label: "Register interest" },
        { to: "/dialogues/participants", label: "Participant experience" },
        { to: "/dialogues/partnerships", label: "Partnerships" },
        { to: "/dialogues/media", label: "Media centre" },
      ],
    },
    {
      title: "Knowledge",
      links: [
        { to: "/dialogues/resources", label: "Resources" },
        { to: "/dialogues/news", label: "News & insights" },
        { to: "/dialogues/contact", label: "Contact the secretariat" },
      ],
    },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#172C42] text-[#FAF6F0]">
      <div className="kpd-grid-light pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-[1240px] px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <KpdBrand light />
            <p className="mt-5 max-w-xs text-[13px] leading-relaxed text-[#FAF6F0]/60">{EVENT.tagline}</p>
            <p className="kpd-eyebrow mt-6 text-[#33CC7A]">Organised by {EVENT.organiser}</p>
            <p className="mt-2 text-[12px] text-[#FAF6F0]/45">
              {EVENT.city}, {EVENT.country} · Edition {EVENT.edition}
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <p className="kpd-eyebrow text-[#FAF6F0]/45">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="text-[13px] text-[#FAF6F0]/72 transition-colors hover:text-[#33CC7A]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#FAF6F0]/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11.5px] text-[#FAF6F0]/45">
            © {new Date().getFullYear()} {EVENT.organiser}. Kenya Policy Dialogues is convened by the Lab.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {[
              { to: "/dialogues/legal/privacy", label: "Privacy notice" },
              { to: "/dialogues/legal/terms", label: "Terms" },
              { to: "/dialogues/legal/accessibility", label: "Accessibility" },
              { to: "/dialogues/legal/conduct", label: "Code of conduct" },
            ].map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="text-[11.5px] text-[#FAF6F0]/55 underline decoration-[#FAF6F0]/20 underline-offset-4 transition-colors hover:text-[#33CC7A]"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export function KpdShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="kpd flex min-h-screen flex-col bg-[#FAF6F0]">
      <a
        href="#kpd-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:bg-[#172C42] focus:px-4 focus:py-2 focus:text-[13px] focus:text-[#FAF6F0]"
      >
        Skip to content
      </a>
      <KpdHeader />
      <main id="kpd-main" className="flex-1">
        {children}
      </main>
      <KpdFooter />
    </div>
  );
}

/** Editorial page header for interior pages. */
export function KpdIntro({
  eyebrow,
  title,
  lede,
  meta,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  meta?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-[#172C42]/10 bg-[#172C42] text-[#FAF6F0]">
      <div className="kpd-grid-light pointer-events-none absolute inset-0 opacity-70" aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 size-[420px] rounded-full opacity-25 blur-3xl"
        style={{ background: "radial-gradient(closest-side,#1A8F52,transparent)" }}
      />
      <div className="relative mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE }}>
          <p className="kpd-eyebrow text-[#33CC7A]">{eyebrow}</p>
          <h1 className="kpd-display mt-4 max-w-4xl text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl lg:text-[2.9rem]">
            {title}
          </h1>
          {lede && <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#FAF6F0]/72">{lede}</p>}
          {meta && <div className="mt-7">{meta}</div>}
        </motion.div>
      </div>
    </section>
  );
}

/** Consistent section frame and heading. */
export function KpdSection({
  children,
  tone = "paper",
  className,
  id,
}: {
  children: React.ReactNode;
  tone?: "paper" | "white" | "sand" | "navy";
  className?: string;
  id?: string;
}) {
  const tones = {
    paper: "bg-[#FAF6F0]",
    white: "bg-white",
    sand: "bg-[#EFE7DC]",
    navy: "bg-[#172C42] text-[#FAF6F0]",
  };
  return (
    <section id={id} className={cn("border-b border-[#172C42]/8", tones[tone], className)}>
      <div className="mx-auto max-w-[1240px] px-4 py-14 sm:px-6 sm:py-16 lg:px-8">{children}</div>
    </section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  lede,
  right,
  light = false,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  right?: React.ReactNode;
  light?: boolean;
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className={cn("kpd-eyebrow", light ? "text-[#33CC7A]" : "text-[#1A8F52]")}>{eyebrow}</p>
        <h2
          className={cn(
            "kpd-display mt-3 text-2xl leading-[1.15] font-semibold tracking-tight sm:text-[2rem]",
            light ? "text-[#FAF6F0]" : "text-[#172C42]",
          )}
        >
          {title}
        </h2>
        {lede && (
          <p className={cn("mt-3 text-[14.5px] leading-relaxed", light ? "text-[#FAF6F0]/65" : "text-[#172C42]/65")}>
            {lede}
          </p>
        )}
      </div>
      {right}
    </div>
  );
}

export const kpdButton =
  "kpd-display inline-flex items-center justify-center gap-2 px-5 py-3 text-[12.5px] font-semibold transition-colors disabled:opacity-50";
export const kpdButtonPrimary = `${kpdButton} bg-[#172C42] text-[#FAF6F0] hover:bg-[#1A8F52]`;
export const kpdButtonGreen = `${kpdButton} bg-[#1A8F52] text-white hover:bg-[#137a45]`;
export const kpdButtonGhost = `${kpdButton} border border-[#172C42]/25 text-[#172C42] hover:border-[#1A8F52] hover:text-[#1A8F52]`;
export const kpdInput =
  "w-full border border-[#172C42]/18 bg-white px-3.5 py-2.5 text-[14px] text-[#172C42] outline-none transition-colors placeholder:text-[#172C42]/35 focus:border-[#1A8F52] focus:ring-2 focus:ring-[#1A8F52]/15";
export const kpdLabel = "kpd-display block text-[11px] font-semibold tracking-[0.1em] text-[#172C42]/70 uppercase";
