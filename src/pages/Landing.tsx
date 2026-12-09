import { useMemo } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  FileCheck2,
  Globe2,
  Layers,
  ScrollText,
  Users2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/SiteChrome";
import { AfricaMap, WorldMap } from "@/components/map/PolicyMap";
import { LiveSignalStrip } from "@/components/LiveSignals";
import { RECORD_BY_ID, WORLD_PINS, COVERAGE } from "@/lib/mapData";
import { RADAR_DIMENSIONS, TRACKED_RADAR } from "@/lib/radar";
import { useCmsEntries, useSiteContent } from "@/lib/cms";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { CLUSTERS, PROGRAMMES } from "@/lib/institution";
import { PublicationCard, formatDate } from "@/components/institutional/Kit";
import { EASE, fadeUp, stagger, staggerItem } from "@/lib/motion";

const FEATURED_IDS = ["ke", "ng", "za", "gh", "ug", "rw", "de", "br", "in"];
const RUNG_TONES = ["border-t-sage", "border-t-violet", "border-t-violet-soft", "border-t-forest"];
const TRACKER_STATUS_STYLES: Record<string, string> = {
  Implemented: "bg-forest/10 text-forest ring-forest/20",
  Adopted: "bg-sage/10 text-forest ring-sage/25",
  "Under consultation": "bg-violet/10 text-violet ring-violet/25",
  "Under review": "bg-violet-soft/15 text-[#4c3a80] ring-violet-soft/40",
};

const DEFAULT_PAPERS = [
  {
    id: "p1",
    kind: "Working paper",
    title: "Reserved seats and the substance of youth representation",
    meta: "Uganda · Tanzania · Kenya · 14 pp.",
    icon: ScrollText,
  },
  {
    id: "p2",
    kind: "Methods brief",
    title: "Verifying youth policy records without inventing indices",
    meta: "Lab Methods Series · 6 pp.",
    icon: BookOpen,
  },
  {
    id: "p3",
    kind: "Comparative brief",
    title: "Youth agencies and the budget question",
    meta: "9-country comparison · 11 pp.",
    icon: FileCheck2,
  },
];

interface PaperCard {
  id: string;
  kind: string;
  title: string;
  meta: string;
  href?: string;
  icon: typeof ScrollText;
}

export default function Landing() {
  const c = useSiteContent();
  const featured = FEATURED_IDS.map((id) => RECORD_BY_ID.get(id)).filter(Boolean);

  // Studio lists are the source of truth once the editor adds anything;
  // until then the in-code copy above renders unchanged.
  const cmsPapers = useCmsEntries("papers");
  const cmsRungs = useCmsEntries("rungs");

  const papers = useMemo<PaperCard[]>(() => {
    if (cmsPapers.length === 0) return DEFAULT_PAPERS;
    return cmsPapers.map((p, i) => ({
      id: p.id,
      kind: p.kind?.trim() || "Lab publication",
      title: p.title,
      meta: p.meta?.trim() || "Lab · Research",
      href: p.href,
      icon: DEFAULT_PAPERS[i % DEFAULT_PAPERS.length].icon,
    }));
  }, [cmsPapers]);

  const rungs = useMemo(() => {
    if (cmsRungs.length > 0) {
      return cmsRungs.map((r, i) => ({
        rung: `Rung ${i + 1}`,
        title: r.title,
        body: r.body ?? "",
        tone: RUNG_TONES[i % RUNG_TONES.length],
      }));
    }
    return [
      { rung: "Rung 1", title: c["rung1.title"], body: c["rung1.body"], tone: RUNG_TONES[0] },
      { rung: "Rung 2", title: c["rung2.title"], body: c["rung2.body"], tone: RUNG_TONES[1] },
      { rung: "Rung 3", title: c["rung3.title"], body: c["rung3.body"], tone: RUNG_TONES[2] },
      { rung: "Rung 4", title: c["rung4.title"], body: c["rung4.body"], tone: RUNG_TONES[3] },
    ];
  }, [cmsRungs, c]);

  return (
    <PageShell>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden border-b border-border/70 bg-card">
        <div className="hairline-grid absolute inset-0 opacity-60" aria-hidden />
        <motion.div
          aria-hidden
          animate={{ opacity: [0.18, 0.3, 0.18] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 right-[-10%] size-[560px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, color-mix(in srgb, var(--violet) 42%, transparent), transparent)",
          }}
        />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8 lg:px-8 lg:pt-20 lg:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <p className="eyebrow flex items-center gap-2 text-violet">
              <motion.span
                className="inline-block size-1.5 rounded-full bg-violet"
                animate={{ scale: [1, 1.6, 1], opacity: [1, 0.6, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
              {c["hero.eyebrow"]}
            </p>
            <h1 className="mt-5 font-serif-display text-[2.65rem] leading-[1.04] tracking-tight sm:text-6xl">
              {c["hero.titleA"]}
              <br />
              meets{" "}
              <span className="relative inline-block text-violet">
                {c["hero.titleB"]}
                <motion.svg
                  aria-hidden
                  viewBox="0 0 220 12"
                  className="absolute -bottom-1.5 left-0 w-full text-violet-soft"
                  preserveAspectRatio="none"
                  initial={{ pathLength: 0 }}
                >
                  <motion.path
                    d="M2 8 C 60 2, 160 2, 218 7"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, delay: 0.5, ease: EASE }}
                  />
                </motion.svg>
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {c["hero.lede"]}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="bg-forest text-paper hover:bg-forest-deep"
              >
                <Link to="/research">
                  {c["hero.primaryCta"]}
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-forest/30 text-forest hover:bg-forest/5 hover:text-forest"
              >
                <Link to="/publications">{c["hero.secondaryCta"]}</Link>
              </Button>
            </div>

            {/* Stat strip */}
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-border pt-6">
              {[
                [String(COVERAGE.covered), "structured country records"],
                [String(COVERAGE.partial), "partial records in review"],
                [String(COVERAGE.totalAfrica), "African states mapped"],
              ].map(([n, label], i) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.1, ease: EASE }}
                >
                  <dt className="num text-3xl font-semibold tracking-tight text-violet">
                    {n}
                  </dt>
                  <dd className="mt-1 text-[11px] leading-snug text-muted-foreground">
                    {label}
                  </dd>
                </motion.div>
              ))}
            </dl>
          </motion.div>

          {/* Hero map — real geography, interactive */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
            className="relative"
          >
            <div className="thin-frame grain relative overflow-hidden rounded-xl bg-forest-deep shadow-[0_24px_60px_-24px_rgba(11,11,14,0.55)]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <p className="num text-[10px] tracking-[0.18em] text-paper/60 uppercase">
                  {c["hero.mapLabel"]}
                </p>
                <p className="num flex items-center gap-1.5 text-[10px] tracking-[0.14em] text-violet-soft uppercase">
                  <motion.span
                    className="inline-block size-1.5 rounded-full bg-violet-soft"
                    animate={{ opacity: [1, 0.3, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  />
                  Live records
                </p>
              </div>
              <AfricaMap className="px-2 pt-2 pb-14" />
            </div>
            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              {c["hero.mapCaption"]}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ====================== INSTITUTIONAL STRIP ====================== */}
      <section className="border-b border-border/70 bg-background">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-4 py-6 sm:px-6 lg:px-8">
          <p className="num text-[10px] tracking-[0.2em] text-muted-foreground/70 uppercase">
            Framed for the rigor of
          </p>
          {["African Union Youth Charter", "UN Youth Office", "OECD Youth Policy Toolkit", "ILO School-to-Work Transitions"].map(
            (name) => (
              <span
                key={name}
                className="text-[13px] font-medium tracking-tight text-muted-foreground/75"
              >
                {name}
              </span>
            ),
          )}
        </div>
      </section>

      {/* ========================= OBSERVATORY ========================= */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow text-violet">{c["observatory.eyebrow"]}</p>
            <h2 className="mt-3 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
              {c["observatory.title"]}
            </h2>
          </div>
          <Link
            to="/observatory"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-violet"
          >
            {c["observatory.link"]}
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <motion.div
            {...fadeUp}
            className="thin-frame overflow-hidden rounded-xl bg-card p-4 sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold tracking-tight">{c["observatory.mapTitle"]}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {c["observatory.mapCaption"]}
                </p>
              </div>
              <WorldRegionFilter />
            </div>
            <WorldMap className="rounded-lg border border-border/60 bg-background" />
          </motion.div>

          <motion.div {...fadeUp} className="flex flex-col gap-4">
            {[
              {
                icon: Globe2,
                title: c["observatory.f1Title"],
                body: c["observatory.f1Body"],
              },
              {
                icon: Layers,
                title: c["observatory.f2Title"],
                body: c["observatory.f2Body"],
              },
              {
                icon: Compass,
                title: c["observatory.f3Title"],
                body: c["observatory.f3Body"],
              },
            ].map((f) => (
              <div
                key={f.title}
                className="thin-frame group flex-1 rounded-xl bg-card p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-20px_rgba(11,11,14,0.45)]"
              >
                <f.icon className="size-5 text-violet transition-transform duration-300 group-hover:scale-110" />
                <p className="mt-3 text-[15px] font-semibold tracking-tight">{f.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ========================= POLICY TRACKER ========================= */}
      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow text-violet">{c["tracker.eyebrow"]}</p>
              <h2 className="mt-3 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
                {c["tracker.title"]}
              </h2>
            </div>
            <Link
              to="/policy-tracker"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-violet"
            >
              {c["tracker.link"]}
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          <div className="mt-10 overflow-hidden rounded-xl border border-border">
            <div className="hidden grid-cols-[1.1fr_1.6fr_1fr_0.9fr] gap-4 border-b border-border bg-muted/60 px-5 py-3 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase sm:grid">
              <span>Country</span>
              <span>Framework</span>
              <span>Status</span>
              <span className="text-right">Updated</span>
            </div>
            {featured.slice(0, 7).map((rec, i) => (
              <motion.div
                key={rec!.id}
                initial={{ opacity: 0, x: -14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: i * 0.05, ease: EASE }}
              >
                <Link
                  to={`/observatory?country=${rec!.id}`}
                  className="group grid gap-1.5 border-b border-border/70 px-5 py-4 transition-colors last:border-0 hover:bg-muted/50 sm:grid-cols-[1.1fr_1.6fr_1fr_0.9fr] sm:items-center sm:gap-4"
                >
                  <span className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
                    <span className="grid size-6 place-items-center rounded-[3px] bg-forest/8 text-[10px] font-bold text-forest uppercase">
                      {rec!.id}
                    </span>
                    {rec!.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {rec!.policyName ?? "Record under verification"}
                  </span>
                  <span>
                    {rec!.policyStatus ? (
                      <span
                        className={cnStatus(
                          TRACKER_STATUS_STYLES[rec!.policyStatus] ??
                            "bg-muted text-muted-foreground ring-border",
                        )}
                      >
                        {rec!.policyStatus}
                      </span>
                    ) : (
                      <span className={cnStatus("bg-muted text-muted-foreground ring-border")}>
                        Partial
                      </span>
                    )}
                  </span>
                  <span className="num text-xs text-muted-foreground sm:text-right">
                    {rec!.lastUpdated ?? "—"}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================== YOUTH PARTICIPATION ====================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="max-w-2xl">
          <p className="eyebrow text-violet">{c["participation.eyebrow"]}</p>
          <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
            {c["participation.title"]}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            {c["participation.lede"]}
          </p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {rungs.map((r) => (
            <motion.div
              key={r.rung}
              variants={staggerItem}
              className={`thin-frame border-t-2 bg-card p-5 transition-shadow duration-300 hover:shadow-[0_14px_34px_-22px_rgba(11,11,14,0.5)] ${r.tone}`}
            >
              <p className="num text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                {r.rung}
              </p>
              <p className="mt-2 font-serif-display text-2xl">{r.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div {...fadeUp} className="mt-8">
          <Link
            to="/youth-participation"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-violet"
          >
            {c["participation.link"]}
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </section>

      {/* ===================== REGIONAL COMPARISONS ===================== */}
      <section className="relative overflow-hidden bg-forest-deep text-paper">
        <div className="hairline-grid absolute inset-0 opacity-[0.06]" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
          <motion.div {...fadeUp}>
            <p className="eyebrow text-violet-soft">{c["comparisons.eyebrow"]}</p>
            <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
              {c["comparisons.title"]}
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-paper/70">
              {c["comparisons.lede"]}
            </p>
            <Button
              asChild
              variant="outline"
              className="mt-8 border-violet-soft/50 bg-transparent text-violet-soft hover:bg-violet/20 hover:text-paper"
            >
              <Link to="/regional-comparisons">
                {c["comparisons.cta"]}
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </motion.div>

          <motion.div {...fadeUp} className="grid gap-3 sm:grid-cols-2">
            {WORLD_PINS.slice(0, 4).map((p, i) => (
              <div
                key={p.region}
                className="rounded-lg border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition-colors duration-300 hover:border-violet-soft/40"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold tracking-tight">{p.label}</p>
                  <span
                    className={`num text-[10px] tracking-[0.14em] uppercase ${
                      p.note === "Primary coverage" ? "text-violet-soft" : "text-paper/50"
                    }`}
                  >
                    {p.note}
                  </span>
                </div>
                <div className="mt-3 flex items-end gap-1.5" aria-hidden>
                  {[0.9, 0.65, 0.8, 0.45, 0.7].map((h, j) => (
                    <motion.span
                      key={j}
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: 0.1 + i * 0.06 + j * 0.05, ease: EASE }}
                      style={{ height: `${h * 34}px`, transformOrigin: "bottom" }}
                      className={`w-6 rounded-[2px] ${
                        j % 2 === 0 ? "bg-violet-soft/70" : "bg-violet/70"
                      }`}
                    />
                  ))}
                </div>
              </div>
            ))}
            <p className="num col-span-full text-[10px] tracking-[0.14em] text-paper/40 uppercase sm:col-span-2">
              Illustrative pattern preview — verify against the matrix before citing.
            </p>
          </motion.div>
        </div>
      </section>

      {/* =========================== RESEARCH =========================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow text-violet">{c["research.eyebrow"]}</p>
            <h2 className="mt-3 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
              {c["research.title"]}
            </h2>
          </div>
          <Link to="/research" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-violet">
            {c["research.link"]}
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {papers.map((p, i) => {
            const cardClass =
              "thin-frame group flex h-full flex-col rounded-xl bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_rgba(11,11,14,0.5)]";
            const card = (
              <>
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-violet-soft">{p.kind}</p>
                  <p.icon className="size-4 text-muted-foreground transition-colors group-hover:text-violet" />
                </div>
                <p className="mt-4 font-serif-display text-xl leading-snug">{p.title}</p>
                <p className="num mt-3 text-[11px] text-muted-foreground">{p.meta}</p>
              </>
            );
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08, ease: EASE }}
              >
                {p.href ? (
                  <a
                    href={p.href}
                    target={p.href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                    className={cardClass}
                  >
                    {card}
                  </a>
                ) : (
                  <Link to="/research" className={cardClass}>
                    {card}
                  </Link>
                )}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* =========================== POLICY RADAR =========================== */}
      <section className="relative overflow-hidden border-y border-border/70 bg-forest-deep text-paper">
        <div className="hairline-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow flex items-center gap-2 text-violet-soft">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-violet-soft opacity-70" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-violet-soft" />
                </span>
                {c["radarSection.eyebrow"]}
              </p>
              <h2 className="mt-3 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
                {c["radarSection.title"]}
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-paper/70">
                {c["radarSection.lede"]}
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="bg-violet-soft text-forest-deep hover:bg-violet-soft/85"
            >
              <Link to="/radar">
                {c["radarSection.cta"]}
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </motion.div>

          <LiveSignalStrip tone="dark" className="mt-8" />

          <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            {/* Radar sweep visual */}
            <motion.div
              {...fadeUp}
              className="thin-frame relative aspect-square max-h-[340px] w-full max-w-[340px] overflow-hidden rounded-full border border-white/15 bg-[#0b0b0e]"
            >
              <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
                {[30, 55, 80].map((r) => (
                  <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#f6f5f9" strokeOpacity="0.08" strokeWidth="0.6" />
                ))}
                <line x1="100" y1="20" x2="100" y2="180" stroke="#f6f5f9" strokeOpacity="0.08" strokeWidth="0.6" />
                <line x1="20" y1="100" x2="180" y2="100" stroke="#f6f5f9" strokeOpacity="0.08" strokeWidth="0.6" />
                <motion.line
                  x1="100"
                  y1="100"
                  x2="100"
                  y2="18"
                  stroke="#b7a6e3"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  style={{ transformOrigin: "100px 100px" }}
                />
                {TRACKED_RADAR.slice(0, 9).map((cw, i) => {
                  const angle = (i / 9) * Math.PI * 2 - Math.PI / 2;
                  const dist = 30 + ((cw.composite % 40) + 10);
                  const x = 100 + Math.cos(angle) * dist;
                  const y = 100 + Math.sin(angle) * dist;
                  return (
                    <motion.circle
                      key={cw.record.id}
                      cx={x}
                      cy={y}
                      r={cw.tier === "high" ? 3 : 2}
                      fill={cw.tier === "high" ? "#b7a6e3" : "#8b6fd8"}
                      animate={{ opacity: [0.35, 1, 0.35] }}
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        delay: i * 0.26,
                        ease: "easeInOut",
                      }}
                    />
                  );
                })}
              </svg>
              <div className="absolute bottom-3 left-4">
                <p className="num text-[10px] tracking-[0.16em] text-paper/50 uppercase">
                  {TRACKED_RADAR.length} records under watch · 5 dimensions
                </p>
              </div>
            </motion.div>

            {/* Dimension list */}
            <motion.div {...fadeUp} className="grid content-center gap-2.5">
              {RADAR_DIMENSIONS.map((d, i) => (
                <div
                  key={d.key}
                  className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur-sm transition-colors duration-300 hover:border-violet-soft/40"
                >
                  <span className="num mt-0.5 text-[10px] text-violet-soft/80">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="text-sm font-semibold tracking-tight">{d.label}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-paper/60">{d.description}</p>
                  </div>
                </div>
              ))}
              <p className="num mt-1 text-[10px] tracking-[0.14em] text-paper/40 uppercase">
                Simulated monitor over real records — stream advances every 12s
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ===================== RESEARCH PROGRAMMES ===================== */}
      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-violet">Research programmes</p>
              <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight sm:text-[2.1rem]">
                Four clusters. Nine programmes. One standard of evidence.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Each programme carries a mandate, standing questions, priority themes and defined
                outputs — from public institutions and the economy to diplomacy, security, AI,
                climate and inclusion.
              </p>
            </div>
            <Link to="/research" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">
              Open the research architecture
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((cluster) => (
              <div key={cluster.id} className="thin-frame rounded-xl bg-paper p-5">
                <p className="text-sm font-semibold tracking-tight">{cluster.title}</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                  {cluster.summary}
                </p>
                <ul className="mt-3 space-y-1 border-t border-border/70 pt-3">
                  {PROGRAMMES.filter((p) => p.clusterId === cluster.id).map((p) => (
                    <li key={p.slug}>
                      <Link
                        to={`/research/${p.slug}`}
                        className="text-[12px] leading-relaxed text-foreground/70 hover:text-violet"
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HomeCatalogs />

      {/* ======================= CLOSING CTA / FOOTER CTA ======================= */}
      <section className="border-t border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="grain relative overflow-hidden rounded-2xl bg-forest px-6 py-14 text-center text-paper sm:px-12"
          >
            <p className="eyebrow text-violet-soft">{c["cta.eyebrow"]}</p>
            <h2 className="mx-auto mt-4 max-w-2xl font-serif-display text-3xl leading-tight sm:text-4xl">
              {c["cta.title"]}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-paper/70">
              {c["cta.lede"]}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="bg-violet-soft text-forest-deep hover:bg-violet-soft/85">
                <Link to="/observatory">
                  {c["cta.primary"]}
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-paper/30 bg-transparent text-paper hover:bg-paper/10 hover:text-paper"
              >
                <Link to="/about" className="inline-flex items-center gap-1.5">
                  <Users2 className="size-4" />
                  {c["cta.secondary"]}
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>
    </PageShell>
  );
}

/* ------------------------------------------------------------------ */
/* Region filter chips above the world map on the homepage             */
/* ------------------------------------------------------------------ */
function WorldRegionFilter() {
  const regions = ["Africa", "Europe", "Asia", "North America", "Latin America & Caribbean", "Oceania"] as const;
  const short: Record<(typeof regions)[number], string> = {
    Africa: "Africa",
    Europe: "Europe",
    Asia: "Asia",
    "North America": "N. America",
    "Latin America & Caribbean": "LatAm",
    Oceania: "Oceania",
  };
  return (
    <div className="flex flex-wrap gap-1.5">
      {regions.map((r) => (
        <Link
          key={r}
          to={`/regional-comparisons?region=${encodeURIComponent(r)}`}
          className="rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-violet/50 hover:text-violet"
        >
          {short[r]}
        </Link>
      ))}
    </div>
  );
}

/**
 * Latest approved records from the platform database. Each block renders only
 * when an approved record exists, so the homepage never shows placeholder
 * research or invented institutional information.
 */
function HomeCatalogs() {
  const publications = useQuery(api.content.listPublications, { limit: 3 });
  const events = useQuery(api.content.listEvents, { includePast: false });
  const articles = useQuery(api.content.listArticles, { limit: 3 });
  const partners = useQuery(api.content.listPartners, {});

  const hasPublications = (publications?.length ?? 0) > 0;
  const hasEvents = (events?.length ?? 0) > 0;
  const hasArticles = (articles?.length ?? 0) > 0;

  return (
    <>
      {hasPublications && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow text-violet">Publications</p>
              <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight sm:text-[2.1rem]">
                Latest approved research.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Reports, briefs and working papers, each with authors, programme and date.
              </p>
            </div>
            <Link to="/publications" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">
              Open the library
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {(publications ?? []).map((p) => (
              <PublicationCard key={p._id} publication={p} />
            ))}
          </div>
        </section>
      )}

      {(hasEvents || hasArticles) && (
        <section className="border-y border-border/70 bg-card">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
            {hasEvents && (
              <div>
                <p className="eyebrow text-violet">Dialogues & events</p>
                <h2 className="mt-3 font-serif-display text-2xl leading-tight tracking-tight sm:text-3xl">
                  Upcoming convenings.
                </h2>
                <ul className="mt-5 divide-y divide-border/70">
                  {(events ?? []).slice(0, 4).map((event) => (
                    <li key={event._id} className="py-3">
                      <Link to={`/events/${event.slug}`} className="group block">
                        <p className="num text-[10px] tracking-[0.14em] text-violet uppercase">
                          {formatDate(event.startsAt, false)} · {event.category}
                        </p>
                        <p className="mt-1 text-[15px] font-medium tracking-tight group-hover:text-violet">
                          {event.title}
                        </p>
                        <p className="mt-1 line-clamp-2 text-[13px] text-muted-foreground">
                          {event.description}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link to="/events" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet">
                  All events and the archive
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            )}
            {hasArticles && (
              <div>
                <p className="eyebrow text-violet">Commentary</p>
                <h2 className="mt-3 font-serif-display text-2xl leading-tight tracking-tight sm:text-3xl">
                  Latest analysis.
                </h2>
                <ul className="mt-5 divide-y divide-border/70">
                  {(articles ?? []).map((article) => (
                    <li key={article._id} className="py-3">
                      <Link to={`/insights/${article.slug}`} className="group block">
                        <p className="num text-[10px] tracking-[0.14em] text-violet uppercase">
                          {article.category} · {article.readingMinutes} min
                        </p>
                        <p className="mt-1 text-[15px] font-medium tracking-tight group-hover:text-violet">
                          {article.title}
                        </p>
                        <p className="mt-1 text-[12px] text-muted-foreground">
                          {article.authorName}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link to="/insights" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet">
                  All commentary
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow text-violet">Institutional partnerships</p>
            <h2 className="mt-3 font-serif-display text-2xl leading-tight tracking-tight sm:text-3xl">
              Built with institutions, not around them.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              The Lab works with universities, research institutions, public bodies, regional
              organisations and independent researchers. Approved partners are listed in the
              register; enquiries are never published as partnerships.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link to="/partnerships" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">
                Partnership register and enquiry
                <ArrowRight className="size-4" />
              </Link>
              <Link to="/get-involved" className="inline-flex items-center gap-1 text-sm font-semibold text-violet">
                Work with the Lab
                <ArrowRight className="size-4" />
              </Link>
            </div>
            {(partners ?? []).length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {(partners ?? []).map((partner) => (
                  <li
                    key={partner._id}
                    className="rounded-full border border-border px-3 py-1 text-[12px] text-muted-foreground"
                  >
                    {partner.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="grain rounded-xl bg-forest-deep p-6 text-paper">
            <p className="eyebrow text-sand">The institution</p>
            <h3 className="mt-2 font-serif-display text-2xl leading-tight">
              Ideas. Evidence. Impact.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-paper/70">
              Read the mission, governance, ethics and independence statements behind the work —
              and the method every record must pass.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs">
              <Link to="/about" className="text-sand underline">
                About the Lab
              </Link>
              <Link to="/policies/research-independence" className="text-sand underline">
                Independence statement
              </Link>
              <Link to="/methodology" className="text-paper/70 underline">
                Methodology
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function cnStatus(extra: string) {
  return `inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${extra}`;
}
