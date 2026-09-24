import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar as RechartsRadar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import {
  Activity,
  ArrowUpRight,
  BookMarked,
  Check,
  Crosshair,
  Gauge,
  Loader2,
  Plus,
  Radio,
  Zap,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageIntro, PageShell } from "@/components/SiteChrome";
import { AfricaMap } from "@/components/map/PolicyMap";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { COVERAGE, RECORD_BY_ID, SUBREGION_IDS, type CountryRecord } from "@/lib/mapData";
import {
  RADAR_DIMENSIONS,
  SIGNAL_KINDS,
  SIGNAL_KIND_BY_KEY,
  TIER_META,
  TRACKED_RADAR,
  SUBREGION_PULSE,
  SUBREGION_STATS,
  type RadarCountry,
  type RadarTier,
  type SignalDimension,
  type SignalKind,
} from "@/lib/radar";

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

const CHART_COLORS = ["#5b21b6", "#16161a", "#8b6fd8"];

const SUBREGIONS = Object.keys(SUBREGION_IDS) as (keyof typeof SUBREGION_IDS)[];

type Scope = "all" | (typeof SUBREGIONS)[number];
type KindFilter = "all" | SignalKind;

function fmtTime(at: number): string {
  return new Date(at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function ago(at: number, now: number): string {
  const m = Math.max(0, Math.floor((now - at) / 60_000));
  if (m < 1) return "just now";
  if (m === 1) return "1 min ago";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  return h === 1 ? "1 hr ago" : `${h} hrs ago`;
}

/** Median baseline per dimension across all tracked records. */
const AFRICA_MEDIAN: Record<SignalDimension, number> = (() => {
  const med = {} as Record<SignalDimension, number>;
  for (const d of RADAR_DIMENSIONS) {
    const vals = TRACKED_RADAR.map((c) => c.values[d.key]).sort((a, b) => a - b);
    const mid = Math.floor(vals.length / 2);
    med[d.key] = vals.length % 2 ? vals[mid] : Math.round((vals[mid - 1] + vals[mid]) / 2);
  }
  return med;
})();

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Radar() {
  const { isAuthenticated } = useAuth();
  const [scope, setScope] = useState<Scope>("all");
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [focusedId, setFocusedId] = useState<string | null>("ke");
  const [chartIds, setChartIds] = useState<string[]>(["ke", "ng", "za"]);
  const [openSignal, setOpenSignal] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // Live signal stream (shared, server-persisted).
  const seed = useMutation(api.radar.seed);
  const pulse = useMutation(api.radar.pulse);
  const rows = useQuery(
    api.radar.list,
    kindFilter === "all" ? { limit: 30 } : { limit: 30, kind: kindFilter },
  );

  // Watchlist (for the focus card's track toggle).
  const watchRows = useQuery(api.watchlist.list, isAuthenticated ? {} : "skip");
  const addWatch = useMutation(api.watchlist.add);
  const removeWatch = useMutation(api.watchlist.remove);
  const trackedIds = useMemo(() => new Set((watchRows ?? []).map((r) => r.countryId)), [watchRows]);

  // Seed once when the stream is empty; tick the monitor while visible.
  const seededRef = useRef(false);
  useEffect(() => {
    if (rows !== undefined && rows.length === 0 && !seededRef.current) {
      seededRef.current = true;
      void seed().catch(() => {
        seededRef.current = false;
      });
    }
  }, [rows, seed]);

  useEffect(() => {
    const tick = setInterval(() => {
      if (document.visibilityState === "visible") void pulse();
    }, 12_000);
    const clock = setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      clearInterval(tick);
      clearInterval(clock);
    };
  }, [pulse]);

  // Records joined onto rows + live momentum (sum of dimension steps).
  const signals = useMemo(
    () =>
      (rows ?? []).map((r) => {
        const record = RECORD_BY_ID.get(r.countryId);
        const momentum = r.delta.reduce((acc, d) => acc + d.step, 0);
        return { ...r, record, momentum };
      }),
    [rows],
  );

  const scoped = useMemo(
    () =>
      scope === "all"
        ? signals
        : signals.filter((s) => s.record?.subRegion === scope),
    [signals, scope],
  );

  const momentumByCountry = useMemo(() => {
    const m = new Map<string, { steps: number; signals: number }>();
    for (const s of signals) {
      const cur = m.get(s.countryId) ?? { steps: 0, signals: 0 };
      m.set(s.countryId, { steps: cur.steps + s.momentum, signals: cur.signals + 1 });
    }
    return m;
  }, [signals]);

  const last = signals[0];
  const perHour = signals.filter((s) => now - s.at < 3_600_000).length;
  const mostActive = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of signals) counts.set(s.countryId, (counts.get(s.countryId) ?? 0) + 1);
    let best: { id: string; n: number } | null = null;
    for (const [id, n] of counts) if (!best || n > best.n) best = { id, n };
    return best;
  }, [signals]);
  const leader = TRACKED_RADAR[0];
  const focused: RadarCountry | undefined = focusedId
    ? TRACKED_RADAR.find((c) => c.record.id === focusedId)
    : undefined;

  const visible = useMemo(
    () => (scope === "all" ? TRACKED_RADAR : TRACKED_RADAR.filter((c) => c.record.subRegion === scope)),
    [scope],
  );

  const chartData = useMemo(
    () =>
      RADAR_DIMENSIONS.map((d) => {
        const row: Record<string, string | number> = { dim: d.short };
        for (const id of chartIds) {
          row[id] = TRACKED_RADAR.find((c) => c.record.id === id)?.values[d.key] ?? 0;
        }
        row.median = AFRICA_MEDIAN[d.key];
        return row;
      }),
    [chartIds],
  );

  const toggleChart = (id: string) => {
    setChartIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev.slice(-(3 - 1)), id].slice(-3),
    );
  };

  const handleTrack = async (countryId: string) => {
    if (!isAuthenticated) {
      toast("Sign in to track countries", {
        description: "Your radar watchlist lives in the briefing room.",
        action: { label: "Sign in", onClick: () => (window.location.href = "/auth?returnTo=%2Fradar") },
      });
      return;
    }
    try {
      if (trackedIds.has(countryId)) {
        await removeWatch({ countryId });
        toast(`Removed ${RECORD_BY_ID.get(countryId)?.name ?? countryId} from your watchlist`);
      } else {
        await addWatch({ countryId });
        toast(`Tracking ${RECORD_BY_ID.get(countryId)?.name ?? countryId}`);
      }
    } catch (error) {
      console.error("Watchlist update failed:", error);
      toast.error("Could not update the watchlist. Try again.");
    }
  };

  const handleMapClick = (record: CountryRecord | undefined, id: string) => {
    setFocusedId(id);
    if (record && record.availability !== "unavailable") {
      setChartIds((prev) => (prev.includes(id) ? prev : [...prev.slice(-2), id]));
    }
  };

  return (
    <PageShell>
      <PageIntro
        eyebrow="Live monitoring · Simulated desk"
        title="Policy Radar"
        lede="A rolling monitor over the Lab's records: five participation dimensions, per-country baselines, and a live signal stream of framework, consultation and representation movements. The monitor advances every 12 seconds while this page is visible."
        accent="violet"
      />

      {/* Stat strip */}
      <div className="border-b border-border/70 bg-background">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden px-4 py-6 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="px-2">
            <p className="eyebrow flex items-center gap-1.5 text-sage">
              <Radio className="size-3.5" /> Monitor
            </p>
            <p className="mt-2 flex items-baseline gap-2">
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-forest opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-forest" />
              </span>
              <span className="num text-sm font-semibold tracking-tight">LIVE</span>
            </p>
            <p className="num mt-1 text-[10px] text-muted-foreground uppercase">
              {rows === undefined
                ? "connecting…"
                : `${signals.length} signals in window · last ${last ? ago(last.at, now) : "—"}`}
            </p>
          </div>
          <div className="px-2">
            <p className="eyebrow flex items-center gap-1.5 text-sage">
              <Activity className="size-3.5" /> Rate
            </p>
            <p className="num mt-2 text-2xl font-semibold tracking-tight">{perHour}</p>
            <p className="num mt-1 text-[10px] text-muted-foreground uppercase">signals · past hour</p>
          </div>
          <div className="px-2">
            <p className="eyebrow flex items-center gap-1.5 text-sage">
              <Zap className="size-3.5" /> Most active
            </p>
            <p className="mt-2 truncate text-sm font-semibold tracking-tight">
              {mostActive ? RECORD_BY_ID.get(mostActive.id)?.name ?? mostActive.id.toUpperCase() : "—"}
            </p>
            <p className="num mt-1 text-[10px] text-muted-foreground uppercase">
              {mostActive ? `${mostActive.n} signals in window` : "no signals yet"}
            </p>
          </div>
          <div className="px-2">
            <p className="eyebrow flex items-center gap-1.5 text-sage">
              <Gauge className="size-3.5" /> Composite leader
            </p>
            <p className="mt-2 truncate text-sm font-semibold tracking-tight">{leader.record.name}</p>
            <p className="num mt-1 text-[10px] text-muted-foreground uppercase">
              {leader.composite}/100 · across 5 dimensions
            </p>
          </div>
        </div>
      </div>

      {/* Map + live feed */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Left: scope + map + focus card */}
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setScope("all")}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition-colors",
                  scope === "all"
                    ? "bg-forest text-paper ring-forest"
                    : "bg-card text-muted-foreground ring-border hover:text-foreground",
                )}
              >
                All Africa
              </button>
              {SUBREGIONS.map((sr) => (
                <button
                  key={sr}
                  type="button"
                  onClick={() => setScope(sr)}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition-colors",
                    scope === sr
                      ? "bg-forest text-paper ring-forest"
                      : "bg-card text-muted-foreground ring-border hover:text-foreground",
                  )}
                >
                  {sr}
                  <span className="num ml-1.5 text-[9px] opacity-70">
                    {TRACKED_RADAR.filter((c) => c.record.subRegion === sr).length}
                  </span>
                </button>
              ))}
            </div>

            <div className="thin-frame mt-4 rounded-xl bg-card p-4">
              <AfricaMap
                selectedId={focusedId}
                onCountryClick={handleMapClick}
              />
            </div>

            {/* Focus card */}
            <AnimatePresence mode="wait">
              {focused && (
                <motion.div
                  key={focused.record.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.18 }}
                  className="thin-frame mt-4 rounded-xl bg-card p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow text-violet-soft">Focused record</p>
                      <h3 className="mt-1 font-serif-display text-2xl tracking-tight">
                        {focused.record.name}
                      </h3>
                      <p className="num mt-0.5 text-[10px] tracking-wide text-muted-foreground uppercase">
                        {focused.record.subRegion} · {focused.record.availability}
                        {focused.record.policyStatus ? ` · ${focused.record.policyStatus}` : ""}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset",
                        TIER_META[focused.tier].chip,
                      )}
                    >
                      {TIER_META[focused.tier].label} · {focused.composite}/100
                    </span>
                  </div>

                  <div className="mt-4 grid gap-2.5">
                    {RADAR_DIMENSIONS.map((d) => {
                      const v = focused.values[d.key];
                      const mom = momentumByCountry.get(focused.record.id);
                      return (
                        <div key={d.key} className="flex items-center gap-3">
                          <span className="w-28 shrink-0 text-xs text-muted-foreground">{d.short}</span>
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${v}%` }}
                              transition={{ duration: 0.5, ease: "easeOut" }}
                              className={cn(
                                "h-full rounded-full",
                                v >= 60 ? "bg-violet" : v >= 40 ? "bg-sage" : v > 0 ? "bg-violet-soft" : "bg-border",
                              )}
                            />
                          </div>
                          <span className="num w-10 shrink-0 text-right text-xs tabular-nums">{v}</span>
                        </div>
                      );
                    })}
                  </div>

                  {momentumByCountry.has(focused.record.id) && (
                    <p className="num mt-3 text-[10px] tracking-wide text-muted-foreground uppercase">
                      Live momentum {momentumByCountry.get(focused.record.id)!.steps > 0 ? "+" : ""}
                      {momentumByCountry.get(focused.record.id)!.steps} pts across{" "}
                      {momentumByCountry.get(focused.record.id)!.signals} signal
                      {momentumByCountry.get(focused.record.id)!.signals === 1 ? "" : "s"}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      variant={trackedIds.has(focused.record.id) ? "outline" : "default"}
                      size="sm"
                      className={
                        trackedIds.has(focused.record.id)
                          ? "cursor-pointer border-forest/30 text-forest hover:bg-forest/5"
                          : "cursor-pointer bg-forest text-paper hover:bg-forest-deep"
                      }
                      onClick={() => void handleTrack(focused.record.id)}
                    >
                      {trackedIds.has(focused.record.id) ? (
                        <>
                          <Check className="size-3.5" /> Tracking
                        </>
                      ) : (
                        <>
                          <Plus className="size-3.5" /> Track this record
                        </>
                      )}
                    </Button>
                    <Button asChild size="sm" variant="ghost" className="cursor-pointer text-forest hover:bg-forest/5">
                      <Link to={`/observatory/country/${focused.record.id}`}>
                        Open full profile <ArrowUpRight className="size-3.5" />
                      </Link>
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: live feed */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="eyebrow text-violet-soft">Signal feed</p>
              <p className="num text-[10px] tracking-wide text-muted-foreground uppercase">
                stream advances every 12s
              </p>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setKindFilter("all")}
                className={cn(
                  "cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition-colors",
                  kindFilter === "all"
                    ? "bg-forest text-paper ring-forest"
                    : "bg-card text-muted-foreground ring-border hover:text-foreground",
                )}
              >
                All kinds
              </button>
              {SIGNAL_KINDS.map((k) => (
                <button
                  key={k.key}
                  type="button"
                  onClick={() => setKindFilter(k.key)}
                  className={cn(
                    "cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition-colors",
                    kindFilter === k.key
                      ? "bg-forest text-paper ring-forest"
                      : cn("hover:opacity-80", k.chip),
                  )}
                >
                  {k.label}
                </button>
              ))}
            </div>

            <div className="thin-frame mt-3 max-h-[640px] overflow-y-auto rounded-xl bg-card">
              {rows === undefined ? (
                <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground">
                  <Loader2 className="size-4 animate-spin" />
                  <span className="text-sm">Connecting to the monitor…</span>
                </div>
              ) : scoped.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <p className="text-sm font-medium">No signals in this slice yet.</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    The monitor emits every 12 seconds — try another scope or kind.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border/70">
                  <AnimatePresence initial={false}>
                    {scoped.map((s) => {
                      const kind = SIGNAL_KIND_BY_KEY.get(s.kind as SignalKind);
                      const open = openSignal === s._id;
                      return (
                        <motion.li
                          key={s._id}
                          layout
                          initial={{ opacity: 0, y: -10, backgroundColor: "rgba(91,33,182,0.08)" }}
                          animate={{ opacity: 1, y: 0, backgroundColor: "rgba(91,33,182,0)" }}
                          transition={{ duration: 0.5 }}
                          className="px-5 py-4"
                        >
                          <button
                            type="button"
                            onClick={() => setOpenSignal(open ? null : s._id)}
                            className="w-full cursor-pointer text-left"
                            aria-expanded={open}
                          >
                            <div className="flex items-center gap-2">
                              <span className={cn("size-1.5 shrink-0 rounded-full", kind?.dot ?? "bg-muted")} />
                              <span className="num text-[10px] tracking-wide text-muted-foreground uppercase">
                                {fmtTime(s.at)} · {ago(s.at, now)}
                              </span>
                              <span
                                className={cn(
                                  "ml-auto shrink-0 rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide ring-1 ring-inset",
                                  kind?.chip,
                                )}
                              >
                                {kind?.label ?? s.kind}
                              </span>
                            </div>
                            <p className="mt-1.5 text-sm font-semibold leading-snug tracking-tight">{s.title}</p>
                            {!open && (
                              <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{s.body}</p>
                            )}
                          </button>

                          {open && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              className="overflow-hidden"
                            >
                              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{s.body}</p>
                              <p className="num mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground/80 uppercase">
                                <BookMarked className="size-3" /> {s.source}
                              </p>
                              {s.delta.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {s.delta.map((d) => (
                                    <span
                                      key={d.dimension}
                                      className={cn(
                                        "num rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide ring-1 ring-inset",
                                        d.step >= 0
                                          ? "bg-forest/10 text-forest ring-forest/20"
                                          : "bg-violet/10 text-violet ring-violet/25",
                                      )}
                                    >
                                      {d.step > 0 ? "+" : ""}
                                      {d.step} {d.dimension}
                                    </span>
                                  ))}
                                </div>
                              )}
                              <div className="mt-3 flex flex-wrap gap-2">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="cursor-pointer text-forest hover:bg-forest/5"
                                  onClick={() => {
                                    setFocusedId(s.countryId);
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                  }}
                                >
                                  <Crosshair className="size-3.5" /> Focus on map
                                </Button>
                                <Button
                                  asChild
                                  size="sm"
                                  variant="ghost"
                                  className="cursor-pointer text-forest hover:bg-forest/5"
                                >
                                  <Link to={`/observatory/country/${s.countryId}`}>
                                    Open profile <ArrowUpRight className="size-3.5" />
                                  </Link>
                                </Button>
                              </div>
                            </motion.div>
                          )}
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Comparison radar + ranked board */}
      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-violet">Dimension comparison</p>
              <h2 className="mt-3 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
                Five dimensions, compared live
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                Pick up to three records. The grey polygon is the tracked-Africa median — the honest
                middle of the {TRACKED_RADAR.length} records the Lab currently holds.
              </p>
            </div>
            <p className="num text-[10px] tracking-wide text-muted-foreground uppercase">
              coverage {COVERAGE.covered} covered · {COVERAGE.partial} partial · {COVERAGE.totalAfrica} states
            </p>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div className="thin-frame rounded-xl bg-background p-5">
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={chartData} outerRadius="72%">
                    <PolarGrid stroke="#ddd9e8" />
                    <PolarAngleAxis
                      dataKey="dim"
                      tick={{ fontSize: 11, fill: "#6b6878", fontFamily: "JetBrains Mono" }}
                    />
                    <PolarRadiusAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 9, fill: "#a5a1b3", fontFamily: "JetBrains Mono" }}
                      tickCount={5}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#fbfafd",
                        border: "1px solid #ddd9e8",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                    <RechartsRadar
                      name="Africa median"
                      dataKey="median"
                      stroke="#a5a1b3"
                      strokeDasharray="4 4"
                      fill="#a5a1b3"
                      fillOpacity={0.06}
                    />
                    {chartIds.map((id, i) => (
                      <RechartsRadar
                        key={id}
                        name={RECORD_BY_ID.get(id)?.name ?? id.toUpperCase()}
                        dataKey={id}
                        stroke={CHART_COLORS[i % CHART_COLORS.length]}
                        fill={CHART_COLORS[i % CHART_COLORS.length]}
                        fillOpacity={0.14}
                        strokeWidth={2}
                      />
                    ))}
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border/70 pt-3">
                {visible.slice(0, 10).map((c) => (
                  <button
                    key={c.record.id}
                    type="button"
                    onClick={() => toggleChart(c.record.id)}
                    className={cn(
                      "cursor-pointer rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition-colors",
                      chartIds.includes(c.record.id)
                        ? "bg-forest text-paper ring-forest"
                        : "bg-card text-muted-foreground ring-border hover:text-foreground",
                    )}
                  >
                    {c.record.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Ranked board */}
            <div className="thin-frame rounded-xl bg-background p-5">
              <p className="eyebrow text-violet-soft">Tracked ranking</p>
              <ul className="mt-3 divide-y divide-border/70">
                {visible.map((c, i) => {
                  const mom = momentumByCountry.get(c.record.id);
                  return (
                    <li key={c.record.id}>
                      <button
                        type="button"
                        onClick={() => setFocusedId(c.record.id)}
                        className="flex w-full cursor-pointer items-center gap-3 py-2.5 text-left transition-colors hover:bg-muted/40"
                      >
                        <span className="num w-5 text-[10px] text-muted-foreground">{i + 1}</span>
                        <span
                          className="size-2 shrink-0 rounded-[2px]"
                          style={{ backgroundColor: TIER_META[c.tier as RadarTier].fill }}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium tracking-tight">
                            {c.record.name}
                          </span>
                          <span className="num block text-[9px] tracking-wide text-muted-foreground uppercase">
                            {c.record.subRegion}
                            {mom ? ` · momentum ${mom.steps > 0 ? "+" : ""}${mom.steps}` : ""}
                          </span>
                        </span>
                        <span className="num text-sm font-semibold tabular-nums">{c.composite}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pulse board + integrity note */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="eyebrow text-sage">Sub-regional pulse</p>
            <h2 className="mt-3 font-serif-display text-3xl tracking-tight">Where the signal is</h2>
            <div className="mt-6 grid gap-3">
              {SUBREGIONS.map((sr) => {
                const st = SUBREGION_STATS[sr];
                const avg = st && st.tracked > 0 ? Math.round(st.compositeSum / st.tracked) : 0;
                const tier: RadarTier = avg >= 60 ? "high" : avg >= 40 ? "developing" : avg > 0 ? "emerging" : "sparse";
                const pulseCount = SUBREGION_PULSE[sr] ?? 0;
                return (
                  <button
                    key={sr}
                    type="button"
                    onClick={() => setScope(sr)}
                    className="group w-full cursor-pointer rounded-lg px-3 py-3 text-left ring-1 ring-inset ring-border transition-colors hover:bg-card"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-medium tracking-tight group-hover:text-forest">{sr}</span>
                      <span className="num text-[10px] text-muted-foreground uppercase">
                        {st?.tracked ?? 0}/{st?.n ?? 0} tracked · avg {avg} · chronology pulses {pulseCount}
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${Math.max(2, avg)}%`, backgroundColor: TIER_META[tier].fill }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="thin-frame rounded-xl bg-forest-deep p-6 text-paper">
            <p className="eyebrow text-sand">How to read this page</p>
            <h3 className="mt-3 font-serif-display text-2xl leading-snug tracking-tight">
              Simulated monitor, real records
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-paper/70">
              The radar runs on the Lab's own Convex backend. There is no external feed: the monitor
              emits editorial signals derived from the source register every twelve seconds, so the
              stream is a demonstration of liveness, not journalism.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-paper/70">
              Dimension baselines are deterministic constructions from each record's cited fields —
              status, institution, mechanism count, indexed documents. Thin records score low, and
              the Lab never rounds a gap into a number.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm" className="border-white/25 bg-transparent text-paper hover:bg-white/10 hover:text-paper">
                <Link to="/methodology">Read the methodology</Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="border-white/25 bg-transparent text-paper hover:bg-white/10 hover:text-paper">
                <Link to="/documents">Source register</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
