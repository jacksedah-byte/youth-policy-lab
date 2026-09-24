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
import { RECORD_BY_ID, WORLD_PINS, COVERAGE } from "@/lib/mapData";
import { RADAR_DIMENSIONS, TRACKED_RADAR } from "@/lib/radar";

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.55, ease: "easeOut" as const },
};

const FEATURED_IDS = ["ke", "ng", "za", "gh", "ug", "rw", "de", "br", "in"];
const TRACKER_STATUS_STYLES: Record<string, string> = {
  Implemented: "bg-forest/10 text-forest ring-forest/20",
  Adopted: "bg-sage/10 text-forest ring-sage/25",
  "Under consultation": "bg-violet/10 text-violet ring-violet/25",
  "Under review": "bg-sand/25 text-[#6b5b34] ring-sand/50",
};

export default function Landing() {
  const featured = FEATURED_IDS.map((id) => RECORD_BY_ID.get(id)).filter(Boolean);

  return (
    <PageShell>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden border-b border-border/70 bg-card">
        <div className="hairline-grid absolute inset-0 opacity-60" aria-hidden />
        <div
          aria-hidden
          className="absolute -top-40 right-[-10%] size-[560px] rounded-full opacity-25 blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, color-mix(in srgb, var(--violet) 42%, transparent), transparent)",
          }}
        />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8 lg:px-8 lg:pt-20 lg:pb-24">
          <motion.div {...fadeUp}>
            <p className="eyebrow flex items-center gap-2 text-violet">
              <span className="inline-block size-1.5 rounded-full bg-violet" />
              Youth Policy &amp; Governance Lab
            </p>
            <h1 className="mt-5 font-serif-display text-[2.65rem] leading-[1.04] tracking-tight sm:text-6xl">
              Where youth participation
              <br />
              meets{" "}
              <span className="relative inline-block text-forest">
                policy power.
                <svg
                  aria-hidden
                  viewBox="0 0 220 12"
                  className="absolute -bottom-1.5 left-0 w-full text-sand"
                  preserveAspectRatio="none"
                >
                  <path d="M2 8 C 60 2, 160 2, 218 7" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
                </svg>
              </span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              An evidence-led platform tracking how young people participate in
              policymaking, governance and institutional decision-making across
              Africa and around the world.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="bg-forest text-paper hover:bg-forest-deep"
              >
                <Link to="/observatory">
                  Explore the Observatory
                  <ArrowRight className="ml-1 size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-forest/30 text-forest hover:bg-forest/5 hover:text-forest"
              >
                <Link to="/regional-comparisons">View Regional Comparisons</Link>
              </Button>
            </div>

            {/* Stat strip */}
            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-border pt-6">
              {[
                [String(COVERAGE.covered), "structured country records"],
                [String(COVERAGE.partial), "partial records in review"],
                [String(COVERAGE.totalAfrica), "African states mapped"],
              ].map(([n, label]) => (
                <div key={label}>
                  <dt className="num text-3xl font-semibold tracking-tight text-forest">
                    {n}
                  </dt>
                  <dd className="mt-1 text-[11px] leading-snug text-muted-foreground">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </motion.div>

          {/* Hero map — real geography, interactive */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
            className="relative"
          >
            <div className="thin-frame grain relative overflow-hidden rounded-xl bg-forest-deep shadow-[0_24px_60px_-24px_rgba(17,19,21,0.45)]">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <p className="num text-[10px] tracking-[0.18em] text-paper/60 uppercase">
                  Observatory — Africa
                </p>
                <p className="num text-[10px] tracking-[0.14em] text-sand/80 uppercase">
                  Live records
                </p>
              </div>
              <AfricaMap className="px-2 pt-2 pb-14" />
            </div>
            <p className="mt-3 text-center text-[11px] text-muted-foreground">
              Hover any country — every shape is real Natural Earth geography.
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
            <p className="eyebrow text-violet">01 · Observatory</p>
            <h2 className="mt-3 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
              One continent, 54 policy systems, mapped to the same standard.
            </h2>
          </div>
          <Link
            to="/observatory"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest"
          >
            Open the full observatory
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
                <p className="text-sm font-semibold tracking-tight">Global coverage view</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Africa in focus; comparison regions pinned. Click a pin to isolate a region.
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
                title: "Comparative by design",
                body: "Every African record sits beside a comparison set spanning Europe, Asia, the Americas and Oceania — same fields, same sourcing discipline.",
              },
              {
                icon: Layers,
                title: "Status, never scores",
                body: "We record what frameworks exist and where they stand in the policy cycle. No invented indices, no unverifiable rankings.",
              },
              {
                icon: Compass,
                title: "Gaps are data too",
                body: "Countries without verified records stay grey on the map. Absence of evidence is reported, not smoothed over.",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="thin-frame flex-1 rounded-xl bg-card p-5 transition-shadow hover:shadow-[0_10px_30px_-18px_rgba(17,19,21,0.4)]"
              >
                <f.icon className="size-5 text-violet" />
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
              <p className="eyebrow text-violet">02 · Policy Tracker</p>
              <h2 className="mt-3 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
                Follow each framework through the policy cycle.
              </h2>
            </div>
            <Link
              to="/policy-tracker"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest"
            >
              Browse all records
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
            {featured.slice(0, 7).map((rec) => (
              <Link
                key={rec!.id}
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
            ))}
          </div>
        </div>
      </section>

      {/* ====================== YOUTH PARTICIPATION ====================== */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div {...fadeUp} className="max-w-2xl">
          <p className="eyebrow text-violet">03 · Youth Participation</p>
          <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
            From consultation to co-decision.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            The observatory tracks four rungs of institutional participation — and
            where each country's mechanisms actually sit.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              rung: "Rung 1",
              title: "Voice",
              body: "Consultations, surveys and youth hearings convened by ministries and agencies.",
              tone: "border-t-sage",
            },
            {
              rung: "Rung 2",
              title: "Presence",
              body: "Youth councils and delegates with a standing seat in institutional processes.",
              tone: "border-t-violet",
            },
            {
              rung: "Rung 3",
              title: "Influence",
              body: "Drafting roles, budget lines and policy amendments attributable to youth input.",
              tone: "border-t-sand",
            },
            {
              rung: "Rung 4",
              title: "Co-decision",
              body: "Reserved seats, votes on binding decisions, and co-governance structures.",
              tone: "border-t-forest",
            },
          ].map((r, i) => (
            <motion.div
              key={r.rung}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
              className={`thin-frame border-t-2 bg-card p-5 ${r.tone}`}
            >
              <p className="num text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
                {r.rung}
              </p>
              <p className="mt-2 font-serif-display text-2xl">{r.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
            </motion.div>
          ))}
        </div>

        <motion.div {...fadeUp} className="mt-8">
          <Link
            to="/youth-participation"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest"
          >
            Explore the participation ladder
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
      </section>

      {/* ===================== REGIONAL COMPARISONS ===================== */}
      <section className="relative overflow-hidden bg-forest-deep text-paper">
        <div className="hairline-grid absolute inset-0 opacity-[0.06]" aria-hidden />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
          <motion.div {...fadeUp}>
            <p className="eyebrow text-sand">04 · Regional Comparisons</p>
            <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
              The same question, asked of every region.
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-paper/70">
              Does the state build dedicated youth institutions? Do young people
              hold reserved seats? Does participation carry budgetary weight?
              Compare the answers across six regions.
            </p>
            <Button
              asChild
              variant="outline"
              className="mt-8 border-sand/40 bg-transparent text-sand hover:bg-sand/10 hover:text-sand"
            >
              <Link to="/regional-comparisons">
                Open the comparison matrix
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </motion.div>

          <motion.div {...fadeUp} className="grid gap-3 sm:grid-cols-2">
            {WORLD_PINS.slice(0, 4).map((p, i) => (
              <div
                key={p.region}
                className="rounded-lg border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold tracking-tight">{p.label}</p>
                  <span
                    className={`num text-[10px] tracking-[0.14em] uppercase ${
                      p.note === "Primary coverage" ? "text-sand" : "text-violet-soft"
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
                      transition={{ duration: 0.5, delay: 0.1 + i * 0.06 + j * 0.05 }}
                      style={{ height: `${h * 34}px`, transformOrigin: "bottom" }}
                      className={`w-6 rounded-[2px] ${
                        j % 2 === 0 ? "bg-sage/70" : "bg-violet-soft/70"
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
            <p className="eyebrow text-violet">05 · Research</p>
            <h2 className="mt-3 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
              Working papers, briefs and a public method.
            </h2>
          </div>                <Link to="/research" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
              All research
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            {
              kind: "Working paper",
              title: "Reserved seats and the substance of youth representation",
              meta: "Uganda · Tanzania · Kenya · 14 pp.",
              icon: ScrollText,
            },
            {
              kind: "Methods brief",
              title: "Verifying youth policy records without inventing indices",
              meta: "Lab Methods Series · 6 pp.",
              icon: BookOpen,
            },
            {
              kind: "Comparative brief",
              title: "Youth agencies and the budget question",
              meta: "9-country comparison · 11 pp.",
              icon: FileCheck2,
            },
          ].map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: "easeOut" }}
            >
              <Link
                to="/research"
                className="thin-frame group flex h-full flex-col rounded-xl bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_rgba(17,19,21,0.45)]"
              >
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-violet-soft">{p.kind}</p>
                  <p.icon className="size-4 text-muted-foreground transition-colors group-hover:text-forest" />
                </div>
                <p className="mt-4 font-serif-display text-xl leading-snug">{p.title}</p>
                <p className="num mt-3 text-[11px] text-muted-foreground">{p.meta}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* =========================== POLICY RADAR =========================== */}
      <section className="relative overflow-hidden border-y border-border/70 bg-forest-deep text-paper">
        <div className="hairline-grid absolute inset-0 opacity-[0.05]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="eyebrow flex items-center gap-2 text-sand">
                <span className="relative flex size-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sand opacity-70" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-sand" />
                </span>
                06 · Policy Radar — live
              </p>
              <h2 className="mt-3 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
                A rolling monitor over every record, updating while you read.
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-paper/70">
                Five participation dimensions, per-country baselines, and a signal
                stream of framework, consultation and representation movements.
              </p>
            </div>
            <Button
              asChild
              size="lg"
              className="bg-sand text-forest-deep hover:bg-sand/90"
            >
              <Link to="/radar">
                Open the Radar
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </motion.div>

          <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            {/* Radar sweep visual */}
            <motion.div
              {...fadeUp}
              className="thin-frame relative aspect-square max-h-[340px] w-full max-w-[340px] overflow-hidden rounded-full border border-white/15 bg-[#0F2A25]"
            >
              <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden>
                {[30, 55, 80].map((r) => (
                  <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#F7F6F2" strokeOpacity="0.08" strokeWidth="0.6" />
                ))}
                <line x1="100" y1="20" x2="100" y2="180" stroke="#F7F6F2" strokeOpacity="0.08" strokeWidth="0.6" />
                <line x1="20" y1="100" x2="180" y2="100" stroke="#F7F6F2" strokeOpacity="0.08" strokeWidth="0.6" />
                <motion.line
                  x1="100"
                  y1="100"
                  x2="100"
                  y2="18"
                  stroke="#D9C9A7"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  style={{ transformOrigin: "100px 100px" }}
                />
                {TRACKED_RADAR.slice(0, 9).map((c, i) => {
                  const angle = (i / 9) * Math.PI * 2 - Math.PI / 2;
                  const dist = 30 + ((c.composite % 40) + 10);
                  const x = 100 + Math.cos(angle) * dist;
                  const y = 100 + Math.sin(angle) * dist;
                  return (
                    <motion.circle
                      key={c.record.id}
                      cx={x}
                      cy={y}
                      r={c.tier === "high" ? 3 : 2}
                      fill={c.tier === "high" ? "#D9C9A7" : "#847aa9"}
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
                  className="flex items-start gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 backdrop-blur-sm"
                >
                  <span className="num mt-0.5 text-[10px] text-sand/70">{String(i + 1).padStart(2, "0")}</span>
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

      {/* ======================= CLOSING CTA / FOOTER CTA ======================= */}
      <section className="border-t border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <motion.div
            {...fadeUp}
            className="grain relative overflow-hidden rounded-2xl bg-forest px-6 py-14 text-center text-paper sm:px-12"
          >
            <p className="eyebrow text-sand">The Lab</p>
            <h2 className="mx-auto mt-4 max-w-2xl font-serif-display text-3xl leading-tight sm:text-4xl">
              Read the data. Question the gaps. Use it in your work.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-paper/70">
              The observatory is free to browse, every record names its sources,
              and every gap is labelled as a gap.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button asChild size="lg" className="bg-sand text-forest-deep hover:bg-sand/90">
                <Link to="/observatory">
                  Explore the Observatory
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
                  About the Lab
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
          className="rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-violet/40 hover:text-violet"
        >
          {short[r]}
        </Link>
      ))}
    </div>
  );
}

function cnStatus(extra: string) {
  return `inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${extra}`;
}
