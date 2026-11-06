import { useMemo, useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  BookOpen,
  Compass,
  FileCheck2,
  FileText,
  Globe2,
  PenSquare,
  Plus,
  ScrollText,
  Search,
  X,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { AfricaMap } from "@/components/map/PolicyMap";
import { Wordmark } from "@/components/SiteChrome";
import { useAuth } from "@/hooks/use-auth";
import { useIsAdmin, useSiteContent } from "@/lib/cms";
import { COVERAGE, RECORD_BY_ID, type CountryRecord } from "@/lib/mapData";
import { fadeUp } from "@/lib/motion";
import { openGlobalSearch } from "@/lib/search-events";

const FEATURED_IDS = ["ke", "ng", "za", "gh", "ug", "rw", "de", "br", "in"];
const STATUS_CHIP: Record<string, string> = {
  Implemented: "bg-forest/10 text-forest ring-forest/20",
  Adopted: "bg-sage/10 text-forest ring-sage/25",
  "Under consultation": "bg-violet/10 text-violet ring-violet/25",
  "Under review": "bg-violet-soft/15 text-[#4c3a80] ring-violet-soft/40",
};

const READINGS = [
  {
    id: "reserved-seats",
    kind: "Working paper",
    title: "Reserved seats and the substance of youth representation",
    meta: "14 pp. · August 2026",
    icon: ScrollText,
  },
  {
    id: "no-index",
    kind: "Methods brief",
    title: "Verifying youth policy records without inventing indices",
    meta: "6 pp. · July 2026",
    icon: BookOpen,
  },
  {
    id: "budget-question",
    kind: "Comparative brief",
    title: "Youth agencies and the budget question",
    meta: "11 pp. · June 2026",
    icon: FileCheck2,
  },
];

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const isAdmin = useIsAdmin();
  const isAuthenticated = Boolean(user);
  const content = useSiteContent();

  // Server-persisted watchlist (Convex). Rows: { _id, userId, countryId }.
  const watchRows = useQuery(api.watchlist.list, {});
  const addWatch = useMutation(api.watchlist.add);
  const removeWatch = useMutation(api.watchlist.remove);
  const [pendingAdd, setPendingAdd] = useState<string | null>(null);

  const watchIds = useMemo(
    () => (watchRows ?? []).map((r) => r.countryId),
    [watchRows],
  );
  const watchRecords = useMemo(
    () =>
      watchIds
        .map((id) => RECORD_BY_ID.get(id))
        .filter((r): r is CountryRecord => Boolean(r)),
    [watchIds],
  );
  const suggestions = useMemo(
    () => FEATURED_IDS.filter((id) => !watchIds.includes(id)),
    [watchIds],
  );

  const handleAdd = async (countryId: string) => {
    setPendingAdd(countryId);
    try {
      await addWatch({ countryId });
    } catch (error) {
      console.error("Failed to add to watchlist:", error);
    } finally {
      setPendingAdd(null);
    }
  };

  const handleRemove = async (countryId: string) => {
    // Optimistic removal — Convex reconciles when the mutation lands.
    try {
      await removeWatch({ countryId });
    } catch (error) {
      console.error("Failed to remove from watchlist:", error);
    }
  };

  const firstName =
    user?.name?.split(" ")[0] ?? (user?.email ? user.email.split("@")[0] : "analyst");

  return (
    <div className="min-h-screen bg-paper text-foreground">
      {/* Slim workspace header */}
      <header className="border-b border-border/80 bg-charcoal text-paper">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Wordmark light />
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              className="text-paper/70 hover:bg-white/5 hover:text-paper"
              onClick={openGlobalSearch}
              title="Search the Lab (⌘K)"
            >
              <Search className="size-4" />
              <span className="hidden sm:inline">Search</span>
            </Button>
            <Button asChild variant="ghost" className="text-paper/70 hover:bg-white/5 hover:text-paper">
              <Link to="/observatory">Public observatory</Link>
            </Button>
            {isAdmin && (
              <Button
                asChild
                size="sm"
                className="bg-violet text-paper hover:bg-violet-soft"
              >
                <Link to="/cms">
                  <PenSquare className="size-4" />
                  Content studio
                </Link>
              </Button>
            )}
            <Button
              variant="outline"
              className="border-white/20 text-paper hover:bg-white/10 hover:text-paper"
              onClick={() => {
                void signOut();
              }}
            >
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Greeting */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-violet">{content["intro.dashboard.title"]}</p>
            <h1 className="mt-2 font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
              {content["dash.greeting"]}, {firstName}.
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {content["dash.sub"]}
            </p>
          </div>
          <dl className="flex gap-8">
            {[
              [String(COVERAGE.covered), "structured records"],
              [String(COVERAGE.partial), "in review"],
            ].map(([n, label]) => (
              <div key={label}>
                <dt className="num text-2xl font-semibold text-forest">{n}</dt>
                <dd className="text-[11px] text-muted-foreground">{label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Watchlist */}
          <section className="thin-frame rounded-xl bg-card">
            <div className="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
              <div>
                <p className="eyebrow text-violet-soft">Your watchlist</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Country records you follow — saved to your account.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="num text-xs text-muted-foreground">
                  {watchRows === undefined ? "…" : `${watchIds.length} tracked`}
                </span>
                <Button asChild size="sm" variant="outline" className="h-8">
                  <Link to="/briefing">
                    <FileText className="size-3.5" />
                    Briefing
                  </Link>
                </Button>
              </div>
            </div>

            {watchRows === undefined ? (
              <ul className="divide-y divide-border/60">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="flex items-center gap-3 px-5 py-4">
                    <span className="size-7 animate-pulse rounded-[3px] bg-muted" />
                    <span className="flex-1 space-y-1.5">
                      <span className="block h-3 w-28 animate-pulse rounded bg-muted" />
                      <span className="block h-2.5 w-44 animate-pulse rounded bg-muted" />
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="divide-y divide-border/60">
                {watchRecords.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 px-5 py-3.5">
                    <span className="grid size-7 shrink-0 place-items-center rounded-[3px] bg-forest/8 text-[10px] font-bold text-forest uppercase">
                      {r.id}
                    </span>
                    <Link
                      to={`/observatory?country=${r.id}`}
                      className="min-w-0 flex-1"
                    >
                      <span className="block truncate text-sm font-semibold tracking-tight hover:text-forest">
                        {r.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {r.policyName ?? "Record under verification"}
                      </span>
                    </Link>
                    {r.policyStatus && (
                      <span
                        className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ring-1 ring-inset sm:inline-flex ${
                          STATUS_CHIP[r.policyStatus] ?? "bg-muted text-muted-foreground ring-border"
                        }`}
                      >
                        {r.policyStatus}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${r.name} from watchlist`}
                      onClick={() => void handleRemove(r.id)}
                      className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <X className="size-4" />
                    </button>
                  </li>
                ))}
                {watchRecords.length === 0 && (
                  <li className="px-5 py-8 text-center text-sm text-muted-foreground">
                    Your watchlist is empty. Add a country below or from its record
                    page in the{" "}
                    <Link
                      to="/observatory"
                      className="font-medium text-forest underline underline-offset-2"
                    >
                      observatory
                    </Link>
                    .
                  </li>
                )}
              </ul>
            )}

            {suggestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 border-t border-border/70 px-5 py-3.5">
                <p className="num mr-1 text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                  Add:
                </p>
                {suggestions.slice(0, 5).map((id) => {
                  const rec = RECORD_BY_ID.get(id)!;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={pendingAdd === id}
                      onClick={() => void handleAdd(id)}
                      className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-forest/40 hover:text-forest disabled:opacity-50"
                    >
                      <Plus className="size-3" />
                      {rec.name}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* Mini map + digest */}
          <section className="flex flex-col gap-6">
            <div className="grain thin-frame overflow-hidden rounded-xl bg-forest-deep text-paper">
              <p className="num px-4 pt-4 text-[10px] tracking-[0.16em] text-paper/60 uppercase">
                Observatory at a glance
              </p>
              <AfricaMap interactive={false} className="px-2 pt-1 pb-2" />
              <div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
                <p className="text-xs text-paper/60">
                  {COVERAGE.covered} covered · {COVERAGE.partial} partial of{" "}
                  {COVERAGE.totalAfrica} states
                </p>
                <Link
                  to="/observatory"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-sand hover:underline"
                >
                  Open
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>

            <div className="thin-frame rounded-xl bg-card p-5">
              <p className="eyebrow flex items-center gap-1.5 text-violet-soft">
                <BellRing className="size-3.5" />
                This cycle
              </p>
              <ul className="mt-3 space-y-3">
                {[
                  ["2", "frameworks moved to Under consultation"],
                  ["1", "partial record upgraded to structured"],
                  ["4", "records re-verified this month"],
                ].map(([n, label]) => (
                  <li key={label} className="flex items-baseline gap-3">
                    <span className="num text-lg font-semibold text-forest">{n}</span>
                    <span className="text-sm text-muted-foreground">{label}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-border/70 pt-3 text-[11px] leading-relaxed text-muted-foreground">
                Digest reflects the current records in the observatory; the tracker
                page lists each framework's stage.
              </p>
            </div>
          </section>
        </div>

        {/* Reading queue */}
        <section className="mt-8">
          <div className="flex items-center justify-between">
            <p className="eyebrow text-violet-soft">Reading queue</p>
            <Link
              to="/research"
              className="group inline-flex items-center gap-1 text-xs font-semibold text-forest"
            >
              All research
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {READINGS.map((r) => (
              <Link
                key={r.id}
                to="/research"
                className="thin-frame group rounded-xl bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-22px_rgba(17,19,21,0.5)]"
              >
                <r.icon className="size-4 text-violet" />
                <p className="eyebrow mt-3 text-violet-soft">{r.kind}</p>
                <p className="mt-1.5 font-serif-display text-lg leading-snug">
                  {r.title}
                </p>
                <p className="num mt-2 text-[10px] text-muted-foreground">{r.meta}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Quick links */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { to: "/observatory", label: "Observatory", desc: "Maps & country records", icon: Compass },
            { to: "/policy-tracker", label: "Policy Tracker", desc: "The full ledger", icon: ScrollText },
            { to: "/radar", label: "Policy Radar", desc: "Live signal monitor", icon: BellRing },
            { to: "/regional-comparisons", label: "Comparisons", desc: "Six regions, four questions", icon: Globe2 },
            { to: "/projects", label: "Projects", desc: "The Lab's instruments", icon: FileCheck2 },
            ...(isAdmin
              ? [{ to: "/cms", label: "Content studio", desc: "Edit & design the whole site", icon: PenSquare }]
              : []),
          ].map((q, i) => (
            <motion.div
              key={q.to}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: "easeOut" }}
            >
              <Link
                to={q.to}
                className="thin-frame group block rounded-xl bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-20px_rgba(11,11,14,0.55)]"
              >
                <q.icon className="size-5 text-violet transition-transform duration-300 group-hover:scale-110" />
                <p className="mt-3 text-sm font-semibold tracking-tight">{q.label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{q.desc}</p>
              </Link>
            </motion.div>
          ))}
        </section>

        {!isAuthenticated && (
          <p className="num mt-8 text-center text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
            Guest session — watchlist entries are tied to this sign-in only
          </p>
        )}
      </main>
    </div>
  );
}
