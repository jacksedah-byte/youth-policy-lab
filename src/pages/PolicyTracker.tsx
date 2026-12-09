import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useQuery } from "convex/react";
import { Download, Search } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { useSiteContent } from "@/lib/cms";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { LiveSignalStrip } from "@/components/LiveSignals";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { downloadFile, toCsv } from "@/lib/exporters";
import {
  ALL_COUNTRY_RECORDS,
  type CountryRecord,
  type PolicyStatus,
} from "@/lib/mapData";

const STATUS_ORDER: (PolicyStatus | "Partial")[] = [
  "Implemented",
  "Adopted",
  "Under consultation",
  "Under review",
  "Partial",
];

const STATUS_CHIP: Record<string, string> = {
  Implemented: "bg-forest/10 text-forest ring-forest/20",
  Adopted: "bg-sage/10 text-forest ring-sage/25",
  "Under consultation": "bg-violet/10 text-violet ring-violet/25",
  Proposed: "bg-violet/8 text-violet ring-violet/20",
  Draft: "bg-violet/8 text-violet ring-violet/20",
  "Under review": "bg-sand/25 text-[#6b5b34] ring-sand/50",
  Partial: "bg-muted text-muted-foreground ring-border",
  Expired: "bg-muted text-muted-foreground ring-border",
};

export default function PolicyTracker() {
  const content = useSiteContent();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get("status") as PolicyStatus | null;
  const [query, setQuery] = useState("");

  const setStatus = (s: string) => {
    const next = new URLSearchParams(searchParams);
    if (s === "all") next.delete("status");
    else next.set("status", s);
    setSearchParams(next, { replace: true });
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_COUNTRY_RECORDS.filter((c) => {
      if (c.availability === "unavailable") return false;
      if (statusParam) {
        if (statusParam === "Under consultation") {
          if (c.policyStatus !== "Under consultation" && c.policyStatus !== "Proposed" && c.policyStatus !== "Draft")
            return false;
        } else if (c.policyStatus !== statusParam) return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        (c.policyName ?? "").toLowerCase().includes(q) ||
        (c.institution ?? "").toLowerCase().includes(q) ||
        c.region.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      const rank = (r: CountryRecord) =>
        STATUS_ORDER.indexOf((r.policyStatus ?? "Partial") as PolicyStatus | "Partial");
      return rank(a) - rank(b) || a.name.localeCompare(b.name);
    });
  }, [query, statusParam]);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const c of ALL_COUNTRY_RECORDS) {
      if (c.availability === "unavailable") continue;
      const key =
        c.policyStatus === "Proposed" || c.policyStatus === "Draft"
          ? "Under consultation"
          : (c.policyStatus ?? "Partial");
      m.set(key, (m.get(key) ?? 0) + 1);
    }
    return m;
  }, []);

  const exportCsv = () => {
    if (rows.length === 0) return;
    const csv = toCsv(
      rows.map((r) => ({
        Country: r.name,
        ISO: r.id,
        Region: r.region,
        Subregion: r.subRegion ?? "",
        Framework: r.policyName ?? "",
        Stage: r.policyStatus ?? "Partial record",
        Institution: r.institution ?? "",
        Quality: r.quality ?? "",
        Availability: r.availability,
        "Last updated": r.lastUpdated ?? "",
      })),
    );
    const suffix = statusParam ? `-${statusParam.toLowerCase().replace(/\s+/g, "-")}` : "";
    downloadFile(`ypg-policy-tracker${suffix}.csv`, csv, "text/csv;charset=utf-8");
  };

  return (
    <PageShell>
      <PageIntro
        eyebrow={content["intro.tracker.eyebrow"]}
        title={content["intro.tracker.title"]}
        lede={content["intro.tracker.lede"]}
        accent="sand"
      />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <LiveSignalStrip className="mb-6" />

        {/* Cycle strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STATUS_ORDER.map((s, i) => {
            const active = statusParam === s || (s === "Under consultation" && (statusParam === "Proposed" || statusParam === "Draft"));
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(active ? "all" : s)}
                className={`thin-frame group rounded-xl bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-20px_rgba(17,19,21,0.5)] ${
                  active ? "ring-2 ring-violet/60" : ""
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                    Stage {i + 1}
                  </span>
                  <span className="num text-xl font-semibold text-forest">
                    {counts.get(s) ?? 0}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold tracking-tight">{s}</p>
                <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${
                      i <= 1 ? "bg-forest" : i === 2 ? "bg-violet" : "bg-sand"
                    }`}
                    style={{
                      width: `${Math.min(100, ((counts.get(s) ?? 0) / Math.max(1, rows.length || 1)) * 140)}%`,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            <span className="num font-semibold text-foreground">{rows.length}</span>{" "}
            record{rows.length === 1 ? "" : "s"}
            {statusParam ? ` · filtered to “${statusParam}”` : ""}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by country, framework, institution…"
                className="w-72 pl-9"
              />
            </div>
            <Button
              variant="outline"
              onClick={exportCsv}
              disabled={rows.length === 0}
              title="Download the filtered ledger as CSV"
            >
              <Download className="size-4" />
              Export CSV
            </Button>
          </div>
        </div>

        {/* Ledger table */}
        <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card">
          <div className="hidden grid-cols-[1.2fr_1.8fr_1.2fr_1fr_0.7fr] gap-4 border-b border-border bg-muted/60 px-5 py-3 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase md:grid">
            <span>Country</span>
            <span>Framework</span>
            <span>Institution</span>
            <span>Status</span>
            <span className="text-right">Docs</span>
          </div>
          <div className="divide-y divide-border/60">
            {rows.map((c) => (
              <Link
                key={c.id}
                to={`/observatory/country/${c.id}`}
                className="group grid gap-1.5 px-5 py-4 transition-colors hover:bg-muted/40 md:grid-cols-[1.2fr_1.8fr_1.2fr_1fr_0.7fr] md:items-center md:gap-4"
              >
                <span className="flex items-center gap-2.5">
                  <span className="grid size-6 shrink-0 place-items-center rounded-[3px] bg-forest/8 text-[10px] font-bold text-forest uppercase">
                    {c.id}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold tracking-tight">
                      {c.name}
                    </span>
                    <span className="num block text-[10px] tracking-wide text-muted-foreground uppercase">
                      {c.region}
                    </span>
                  </span>
                </span>
                <span className="text-sm text-muted-foreground group-hover:text-foreground">
                  {c.policyName ?? "Record under verification"}
                </span>
                <span className="hidden text-sm text-muted-foreground md:block">
                  {c.institution ?? "—"}
                </span>
                <span>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${
                      STATUS_CHIP[(c.policyStatus ?? "Partial") as string] ??
                      "bg-muted text-muted-foreground ring-border"
                    }`}
                  >
                    {c.policyStatus ?? "Partial"}
                  </span>
                </span>
                <span className="num hidden text-right text-sm text-muted-foreground md:block">
                  {c.documents ?? 0}
                </span>
              </Link>
            ))}
            {rows.length === 0 && (
              <p className="px-5 py-10 text-center text-sm text-muted-foreground">
                Nothing matches that filter. Clear the search or pick another stage.
              </p>
            )}
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Status reflects the publicly documented stage of each framework in the
          national policy cycle. Where a framework has expired or been superseded, the
          record says so — the tracker does not silently re-date entries. Click any row
          for the full country record in the{" "}
          <Link to="/observatory" className="font-medium text-forest underline underline-offset-2">
            observatory
          </Link>
          .
        </p>
      </section>

      {/* Institutional policy records — verified, sourced, dated. */}
      <KenyaPolicyRecords />
    </PageShell>
  );
}

/**
 * Verified Kenyan policy records held in the institutional database.
 * Nothing appears here until an administrator has attached an official source
 * and published the record; the empty state says so rather than estimating.
 */
function KenyaPolicyRecords() {
  const records = useQuery(api.content.listPolicyRecords, { jurisdiction: "ke" });

  return (
    <section className="border-t border-border/70 bg-card">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="eyebrow text-violet">Institutional policy tracker</p>
        <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight">
          Kenyan policies, legislation and strategies.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Each record names the responsible institution, sector, policy status, official source and
          the date it was last verified. Records are published only after a researcher has attached
          a source document.
        </p>

        {records === undefined ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading policy records…</p>
        ) : records.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-border bg-paper px-6 py-10 text-center">
            <p className="text-sm font-semibold tracking-tight">
              Research development underway.
            </p>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              No institutional policy record has been verified and approved yet. The Lab publishes
              no policy status, indicator or ranking until an official source is attached. Read the{" "}
              <Link to="/methodology" className="underline">
                methodology
              </Link>{" "}
              for how a record earns its place.
            </p>
          </div>
        ) : (
          <div className="thin-frame mt-6 overflow-hidden rounded-xl bg-paper">
            <div className="hidden grid-cols-[1.6fr_1fr_0.8fr_0.9fr_0.7fr] gap-4 border-b border-border/70 px-5 py-3 text-[10px] tracking-[0.12em] text-muted-foreground uppercase md:grid">
              <span>Policy</span>
              <span>Institution</span>
              <span>Sector</span>
              <span>Status</span>
              <span>Verified</span>
            </div>
            <div className="divide-y divide-border/60">
              {records.map((record) => (
                <div
                  key={record._id}
                  className="grid gap-1.5 px-5 py-4 md:grid-cols-[1.6fr_1fr_0.8fr_0.9fr_0.7fr] md:items-center md:gap-4"
                >
                  <div>
                    <a
                      href={record.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold tracking-tight text-foreground underline-offset-2 hover:text-violet hover:underline"
                    >
                      {record.title}
                    </a>
                    {record.legislation && (
                      <p className="text-[11px] text-muted-foreground">{record.legislation}</p>
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground">{record.institution}</span>
                  <span className="text-sm text-muted-foreground">{record.sector}</span>
                  <span className="text-sm text-foreground/80">{record.status}</span>
                  <span className="num text-[11px] text-muted-foreground">
                    {record.verifiedAt ?? "Undated"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
