import { useMemo } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { ArrowLeft, Printer, ShieldCheck } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/SiteChrome";
import { useAuth } from "@/hooks/use-auth";
import { useSiteContent } from "@/lib/cms";
import { RECORD_BY_ID, type CountryRecord } from "@/lib/mapData";
import { COUNTRY_PROFILES, documentsFor } from "@/lib/enriched";

const STATUS_CHIP: Record<string, string> = {
  Implemented: "bg-forest/10 text-forest ring-forest/20",
  Adopted: "bg-sage/10 text-forest ring-sage/25",
  "Under consultation": "bg-violet/10 text-violet ring-violet/25",
  "Under review": "bg-violet-soft/15 text-[#4c3a80] ring-violet-soft/40",
  Proposed: "bg-violet/8 text-violet ring-violet/20",
  Draft: "bg-violet/8 text-violet ring-violet/20",
  Expired: "bg-muted text-muted-foreground ring-border",
};

const QUALITY_LABEL: Record<string, string> = {
  verified: "Verified",
  "partially-verified": "Partially verified",
  "source-unavailable": "Source unavailable",
  "under-review": "Under review",
};

function fmtDate(d: Date): string {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

export default function Briefing() {
  const content = useSiteContent();
  const { user } = useAuth();
  const watchRows = useQuery(api.watchlist.list, {});
  const noteRows = useQuery(api.notes.list, {});

  const tracked = useMemo(() => {
    const ids = (watchRows ?? []).map((r) => r.countryId);
    return ids
      .map((id) => RECORD_BY_ID.get(id))
      .filter((r): r is CountryRecord => Boolean(r));
  }, [watchRows]);

  const notesByCountry = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const n of noteRows ?? []) {
      const list = map.get(n.countryId) ?? [];
      list.push(n.body);
      map.set(n.countryId, list);
    }
    return map;
  }, [noteRows]);

  const statusCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of tracked) {
      const key = r.policyStatus ?? "Partial record";
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [tracked]);

  const noteCount = useMemo(
    () => tracked.reduce((acc, rec) => acc + (notesByCountry.get(rec.id)?.length ?? 0), 0),
    [tracked, notesByCountry],
  );
  const generated = new Date();
  const preparedFor = user?.name ?? user?.email ?? "Lab analyst";
  const loading = watchRows === undefined;

  return (
    <div className="min-h-screen bg-paper text-foreground print:bg-white">
      {/* Screen-only chrome */}
      <header className="border-b border-border/80 bg-charcoal text-paper print:hidden">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Wordmark light />
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" className="text-paper/70 hover:bg-white/5 hover:text-paper">
              <Link to="/dashboard">
                <ArrowLeft className="size-4" />
                Briefing room
              </Link>
            </Button>
            <Button
              onClick={() => window.print()}
              className="bg-violet text-paper hover:bg-violet-soft"
            >
              <Printer className="size-4" />
              Print / Save PDF
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 print:max-w-none print:px-0 print:py-0">
        <article className="thin-frame rounded-xl bg-card p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none">
          {/* Cover */}
          <div className="border-b border-border pb-6 print:border-charcoal/20">
            <p className="eyebrow text-violet">Working briefing</p>
            <h1 className="mt-2 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight sm:text-4xl">
              Youth policy watchlist
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground print:text-charcoal/70">
              A snapshot of the country records you follow, the notes you have filed, and the
              sources each record rests on. Prepared from live observatory data.
            </p>
            <dl className="num mt-6 flex flex-wrap gap-x-8 gap-y-2 text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
              <div>
                <dt className="inline">Prepared for: </dt>
                <dd className="inline font-semibold text-foreground">{preparedFor}</dd>
              </div>
              <div>
                <dt className="inline">Generated: </dt>
                <dd className="inline font-semibold text-foreground">{fmtDate(generated)}</dd>
              </div>
              <div>
                <dt className="inline">Records: </dt>
                <dd className="inline font-semibold text-foreground">{tracked.length}</dd>
              </div>
              <div>
                <dt className="inline">Field notes: </dt>
                <dd className="inline font-semibold text-foreground">{noteCount}</dd>
              </div>
            </dl>
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-muted-foreground">Assembling briefing…</p>
          ) : tracked.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-serif-display text-2xl">No countries on the watchlist yet.</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Track a country from its record page or the briefing room, then generate the
                briefing again — it will list each framework, its stage, your notes and sources.
              </p>
              <Button asChild className="mt-5 bg-forest text-paper hover:bg-forest-deep">
                <Link to="/observatory">Open the observatory</Link>
              </Button>
            </div>
          ) : (
            <>
              {/* At-a-glance */}
              <section className="py-6 print:break-inside-avoid">
                <p className="eyebrow text-violet-soft">At a glance</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {[...statusCounts.entries()]
                    .sort((a, b) => b[1] - a[1])
                    .map(([status, count]) => (
                      <li
                        key={status}
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${
                          STATUS_CHIP[status] ?? "bg-muted text-muted-foreground ring-border"
                        }`}
                      >
                        <span className="num">{count}</span>
                        {status}
                      </li>
                    ))}
                </ul>
                <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                  Status describes position in the policy cycle only. The Lab publishes no scores.
                </p>
              </section>

              {/* Country sections */}
              <div className="grid gap-8">
                {tracked.map((rec, i) => {
                  const profile = COUNTRY_PROFILES[rec.id];
                  const docs = documentsFor(rec.id);
                  const notes = notesByCountry.get(rec.id) ?? [];
                  return (
                    <section
                      key={rec.id}
                      className="border-t border-border pt-6 print:break-inside-avoid print:border-charcoal/15"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                            {String(i + 1).padStart(2, "0")} · {rec.subRegion ?? rec.region} ·{" "}
                            {rec.id.toUpperCase()}
                          </p>
                          <h2 className="mt-1 font-serif-display text-2xl leading-tight">{rec.name}</h2>
                          <p className="mt-1 text-sm text-muted-foreground print:text-charcoal/70">
                            {rec.policyName ?? "Record under verification — no framework name verified."}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ring-inset ${
                            STATUS_CHIP[rec.policyStatus ?? ""] ??
                            "bg-muted text-muted-foreground ring-border"
                          }`}
                        >
                          {rec.policyStatus ?? "Partial record"}
                        </span>
                      </div>

                      <dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-border/70 pt-3 text-sm sm:grid-cols-3 print:border-charcoal/10">
                        <div>
                          <dt className="num text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                            Institution
                          </dt>
                          <dd className="mt-0.5 text-[13px]">{rec.institution ?? "Not recorded"}</dd>
                        </div>
                        <div>
                          <dt className="num text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                            Record quality
                          </dt>
                          <dd className="mt-0.5 text-[13px]">
                            {rec.quality ? (QUALITY_LABEL[rec.quality] ?? rec.quality) : "Not assessed"}
                          </dd>
                        </div>
                        <div>
                          <dt className="num text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                            Last updated
                          </dt>
                          <dd className="mt-0.5 text-[13px]">{rec.lastUpdated ?? "—"}</dd>
                        </div>
                      </dl>

                      {profile && (
                        <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground print:text-charcoal/80">
                          {profile.context}
                        </p>
                      )}

                      {notes.length > 0 && (
                        <div className="mt-4">
                          <p className="eyebrow text-violet-soft">Field notes</p>
                          <ul className="mt-2 space-y-1.5">
                            {notes.map((note, j) => (
                              <li key={j} className="flex gap-2 text-[13px] leading-relaxed">
                                <span className="mt-2 size-1 shrink-0 rounded-full bg-violet" />
                                <span>{note}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {(profile?.sources?.length || docs.length > 0) && (
                        <div className="mt-4">
                          <p className="eyebrow text-violet-soft">Sources</p>
                          <ul className="mt-2 space-y-1 text-[12px] leading-relaxed text-muted-foreground print:text-charcoal/70">
                            {profile?.sources.slice(0, 4).map((s) => (
                              <li key={s.label}>
                                <span className="font-medium text-foreground print:text-charcoal">
                                  {s.label}
                                </span>{" "}
                                — {s.detail}
                              </li>
                            ))}
                            {docs.slice(0, 3).map((d) => (
                              <li key={d.id}>
                                <span className="font-medium text-foreground print:text-charcoal">
                                  {d.title}
                                </span>{" "}
                                — {d.type}, {d.year} ({d.status})
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <Link
                        to={`/observatory/country/${rec.id}`}
                        className="num mt-3 inline-block text-[10px] tracking-[0.14em] text-violet uppercase print:hidden"
                      >
                        Open full record →
                      </Link>
                    </section>
                  );
                })}
              </div>

              <footer className="mt-10 border-t border-border pt-4 print:border-charcoal/20">
                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                  <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-forest" />
                  Private working document. Generated from {content["brand.name"]} records, which
                  cite public sources; verify each citation before quoting it outside your team.
                </p>
                <p className="num mt-2 text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                  {content["brand.footerNote"]} · {fmtDate(generated)}
                </p>
              </footer>
            </>
          )}
        </article>
      </main>
    </div>
  );
}
