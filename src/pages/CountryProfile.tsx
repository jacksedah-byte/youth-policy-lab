import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { useMutation, useQuery } from "convex/react";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Database,
  Download,
  FileText,
  NotebookPen,
  Quote,
  Send,
  Trash2,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";
import { PageShell } from "@/components/SiteChrome";
import { useSiteContent } from "@/lib/cms";
import { AfricaMap } from "@/components/map/PolicyMap";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { citationFor, downloadFile, recordCsv, recordJson } from "@/lib/exporters";
import { useAuth } from "@/hooks/use-auth";
import { RECORD_BY_ID } from "@/lib/mapData";
import {
  COUNTRY_PROFILES,
  INDICATORS,
  TIMELINE_EVENTS,
  documentsFor,
} from "@/lib/enriched";

const QUALITY_LABEL: Record<string, string> = {
  verified: "Verified",
  "partially-verified": "Partially verified",
  "source-unavailable": "Source unavailable",
  "under-review": "Under review",
};

export default function CountryProfile() {
  const content = useSiteContent();
  const { countryId } = useParams<{ countryId: string }>();
  const rec = countryId ? RECORD_BY_ID.get(countryId) : undefined;
  const profile = countryId ? COUNTRY_PROFILES[countryId] : undefined;
  const docs = useMemo(
    () => (countryId ? documentsFor(countryId) : []),
    [countryId],
  );

  // Watchlist state
  const { isAuthenticated } = useAuth();
  const watchRows = useQuery(api.watchlist.list, isAuthenticated ? {} : "skip");
  const addWatch = useMutation(api.watchlist.add);
  const removeWatch = useMutation(api.watchlist.remove);
  const watched = Boolean(
    watchRows?.some((r) => r.countryId === countryId),
  );

  // Notes state
  const noteRows = useQuery(api.notes.list, isAuthenticated ? {} : "skip");
  const addNote = useMutation(api.notes.add);
  const removeNote = useMutation(api.notes.remove);
  const [noteDraft, setNoteDraft] = useState("");
  const [noteSaving, setNoteSaving] = useState(false);
  const myNotes = (noteRows ?? []).filter((n) => n.countryId === countryId);

  if (!rec || !countryId) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center">
          <p className="eyebrow text-violet">Unknown record</p>
          <h1 className="mt-3 font-serif-display text-3xl">
            {content["country.unknownTitle"]}
          </h1>
          <Button asChild className="mt-8 bg-forest text-paper hover:bg-forest-deep">
            <Link to="/observatory">
              <ArrowLeft className="mr-1.5 size-4" />
              {content["country.backLabel"]}
            </Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  const unavailable = rec.availability === "unavailable";
  const nationalEvents = TIMELINE_EVENTS.filter((e) =>
    (e.countryIds ?? []).includes(countryId),
  );

  const handleSaveNote = async () => {
    if (!noteDraft.trim() || noteSaving) return;
    setNoteSaving(true);
    try {
      await addNote({ countryId, body: noteDraft.trim() });
      setNoteDraft("");
    } catch (error) {
      console.error("Failed to save note:", error);
    } finally {
      setNoteSaving(false);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    try {
      await removeNote({ noteId: noteId as never });
    } catch (error) {
      console.error("Failed to delete note:", error);
    }
  };

  const handleCite = async () => {
    try {
      await navigator.clipboard.writeText(citationFor(rec));
      toast.success("Citation copied");
    } catch {
      toast.error("Could not copy — the record link is in the address bar");
    }
  };

  const handleExport = (format: "json" | "csv") => {
    const base = `ypg-${rec.id}-record`;
    if (format === "json") {
      downloadFile(`${base}.json`, recordJson(rec), "application/json");
    } else {
      downloadFile(`${base}.csv`, recordCsv(rec), "text/csv;charset=utf-8");
    }
    toast.success(`Downloaded ${format.toUpperCase()}`);
  };

  return (
    <PageShell>
      {/* Record header */}
      <div className="border-b border-border/70 bg-forest text-paper">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            to="/observatory"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-paper/60 transition-colors hover:text-paper"
          >
            <ArrowLeft className="size-3.5" />
            Observatory
          </Link>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="num text-[10px] tracking-[0.18em] text-sand/90 uppercase">
                {rec.subRegion ?? rec.region} · {rec.id}
              </p>
              <h1 className="mt-1 font-serif-display text-4xl leading-tight sm:text-5xl">
                {rec.name}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-paper/70">
                {rec.policyName ?? "Record under verification — no framework name verified yet."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  rec.policyStatus
                    ? "bg-paper/10 text-paper ring-1 ring-paper/20"
                    : "bg-paper/5 text-paper/70 ring-1 ring-paper/10"
                }`}
              >
                {rec.policyStatus ?? (unavailable ? "Data unavailable" : "Partial record")}
              </span>
              <Button
                variant="outline"
                size="sm"
                className="border-paper/30 bg-transparent text-paper hover:bg-paper/10 hover:text-paper"
                onClick={() => void handleCite()}
              >
                <Quote className="size-3.5" />
                Cite
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-paper/30 bg-transparent text-paper hover:bg-paper/10 hover:text-paper"
                  >
                    <Download className="size-3.5" />
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuItem onClick={() => handleExport("json")}>
                    JSON — full record
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport("csv")}>
                    CSV — one spreadsheet row
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {isAuthenticated ? (
                <Button
                  variant="outline"
                  size="sm"
                  className={
                    watched
                      ? "border-sand bg-sand text-forest-deep hover:bg-sand/90"
                      : "border-paper/30 bg-transparent text-paper hover:bg-paper/10 hover:text-paper"
                  }
                  onClick={() => {
                    void (watched
                      ? removeWatch({ countryId })
                      : addWatch({ countryId })
                    ).catch((e) => console.error("Watchlist update failed:", e));
                  }}
                >
                  {watched ? "Tracking" : "Track this record"}
                </Button>
              ) : (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="border-paper/30 bg-transparent text-paper hover:bg-paper/10 hover:text-paper"
                >
                  <Link
                    to={`/auth?returnTo=${encodeURIComponent(`/observatory/country/${countryId}`)}`}
                  >
                    Sign in to track
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {unavailable && (
          <div className="thin-frame mb-10 rounded-xl bg-card p-6">
            <p className="eyebrow text-violet-soft">Data unavailable</p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              {content["country.noRecord"]}
            </p>
          </div>
        )}

        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
          {/* ============ Left column ============ */}
          <div className="space-y-10">
            {/* Editorial context */}
            <section>
              <p className="eyebrow text-violet">Why this record looks like this</p>
              <p className="mt-3 font-serif-display text-2xl leading-snug tracking-tight text-foreground">
                {profile
                  ? profile.context
                  : "This record has not yet been opened. The Lab adds editorial context as records graduate to structured status."}
              </p>
            </section>

            {/* Record fields */}
            <section className="thin-frame overflow-hidden rounded-xl bg-card">
              <div className="border-b border-border/70 px-5 py-3.5">
                <p className="eyebrow text-violet-soft">Structured record</p>
              </div>
              <dl className="divide-y divide-border/60">
                <Row label="Policy status">
                  {rec.policyStatus ? (
                    <span className="inline-flex rounded-full bg-forest/10 px-2.5 py-1 text-[11px] font-semibold text-forest ring-1 ring-forest/20 ring-inset">
                      {rec.policyStatus}
                    </span>
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </Row>
                <Row label="Framework">{rec.policyName ?? "—"}</Row>
                <Row label="Lead institution">{rec.institution ?? "Not yet verified"}</Row>
                {rec.participationMechanisms && (
                  <Row label="Participation mechanisms">
                    <ul className="space-y-1">
                      {rec.participationMechanisms.map((m) => (
                        <li key={m} className="flex items-start gap-2">
                          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-violet" />
                          {m}
                        </li>
                      ))}
                    </ul>
                  </Row>
                )}
                {rec.politicalRepresentation && (
                  <Row label="Political representation">{rec.politicalRepresentation}</Row>
                )}
                <Row label="Record quality">
                  <span className="inline-flex items-center gap-2">
                    <span
                      className={`inline-block size-2 rounded-full ${
                        rec.quality === "verified" ? "bg-forest" : "bg-violet"
                      }`}
                    />
                    {QUALITY_LABEL[rec.quality ?? "under-review"]}
                  </span>
                </Row>
                <Row label="Last updated">
                  <span className="num">{rec.lastUpdated ?? "—"}</span>
                </Row>
              </dl>
            </section>

            {/* Documents */}
            <section>
              <div className="flex items-center justify-between">
                <p className="eyebrow text-violet-soft">
                  Source register · {docs.length} document{docs.length === 1 ? "" : "s"}
                </p>
                <Link
                  to="/documents"
                  className="group inline-flex items-center gap-1 text-xs font-semibold text-forest"
                >
                  Full library
                  <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
              {docs.length > 0 ? (
                <ul className="mt-4 space-y-3">
                  {docs.map((d) => (
                    <li key={d.id} className="thin-frame rounded-xl bg-card p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold tracking-tight">{d.title}</p>
                          <p className="num mt-0.5 text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                            {d.type} · {d.year}
                            {d.pages ? ` · ${d.pages} pp.` : ""}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                            d.status === "Indexed"
                              ? "bg-forest/10 text-forest ring-forest/20"
                              : d.status === "In review"
                                ? "bg-sand/25 text-[#6b5b34] ring-sand/50"
                                : "bg-violet/10 text-violet ring-violet/25"
                          }`}
                        >
                          {d.status}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {d.note}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="thin-frame mt-4 rounded-xl bg-card p-5 text-sm text-muted-foreground">
                  No documents indexed yet for this record. Documents enter the
                  register only when their provenance is confirmed.
                </p>
              )}
            </section>

            {/* Sources consulted */}
            {profile && profile.sources.length > 0 && (
              <section className="thin-frame rounded-xl bg-card p-5">
                <p className="eyebrow text-violet-soft">Sources consulted</p>
                <ul className="mt-3 space-y-2.5">
                  {profile.sources.map((s) => (
                    <li key={s.label} className="flex items-start gap-2.5 text-sm">
                      <FileText className="mt-0.5 size-3.5 shrink-0 text-forest" />
                      <span>
                        <strong className="font-medium text-foreground">{s.label}</strong>
                        <span className="text-muted-foreground"> — {s.detail}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Field notes */}
            <section className="thin-frame rounded-xl bg-card">
              <div className="border-b border-border/70 px-5 py-3.5">
                <p className="eyebrow flex items-center gap-1.5 text-violet-soft">
                  <NotebookPen className="size-3.5" />
                  Your field notes
                </p>
              </div>
              {isAuthenticated ? (
                <div className="p-5">
                  <div className="flex gap-2">
                    <Textarea
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder={`Add a research note about ${rec.name} — what you checked, what to follow up…`}
                      className="min-h-20 flex-1"
                      maxLength={2000}
                    />
                    <Button
                      size="icon"
                      className="mt-1 shrink-0 bg-forest text-paper hover:bg-forest-deep"
                      disabled={!noteDraft.trim() || noteSaving}
                      onClick={() => void handleSaveNote()}
                      aria-label="Save note"
                    >
                      <Send className="size-4" />
                    </Button>
                  </div>
                  {myNotes.length > 0 ? (
                    <ul className="mt-5 space-y-3">
                      {myNotes.map((n) => (
                        <li
                          key={n._id}
                          className="group rounded-lg border border-border/70 bg-background p-3.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
                              {n.body}
                            </p>
                            <button
                              type="button"
                              aria-label="Delete note"
                              onClick={() => void handleDeleteNote(n._id)}
                              className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-destructive group-hover:opacity-100"
                            >
                              <Trash2 className="size-3.5" />
                            </button>
                          </div>
                          <p className="num mt-1.5 text-[10px] text-muted-foreground">
                            {new Date(n.createdAt).toLocaleDateString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 text-xs text-muted-foreground">
                      Notes are private to your account and saved against this record.
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-5">
                  <p className="text-sm text-muted-foreground">
                    Field notes are available to signed-in users.{" "}
                    <Link
                      to={`/auth?returnTo=${encodeURIComponent(`/observatory/country/${countryId}`)}`}
                      className="font-medium text-forest underline underline-offset-2"
                    >
                      Sign in to take notes
                    </Link>{" "}
                    — they stay private to your account.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* ============ Right column ============ */}
          <aside className="space-y-8">
            {/* Quick facts */}
            {profile && (
              <section className="thin-frame rounded-xl bg-card p-5">
                <p className="eyebrow text-violet-soft">Quick facts</p>
                <dl className="mt-4 space-y-3">
                  {profile.facts.map((f) => (
                    <div key={f.label}>
                      <dt className="num text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                        {f.label}
                      </dt>
                      <dd className="text-sm font-medium text-foreground">{f.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {/* Mini map */}
            <section className="grain thin-frame overflow-hidden rounded-xl bg-forest-deep text-paper">
              <p className="num px-4 pt-4 text-[10px] tracking-[0.16em] text-paper/60 uppercase">
                {rec.name} in the continent
              </p>
              <AfricaMap
                interactive={false}
                selectedId={countryId}
                className="px-2 pt-1 pb-2"
              />
            </section>

            {/* Demographic context */}
            <section className="thin-frame rounded-xl bg-card p-5">
              <p className="eyebrow flex items-center gap-1.5 text-violet-soft">
                <TrendingUp className="size-3.5" />
                Demographic context
              </p>
              <div className="mt-4 space-y-4">
                {INDICATORS.filter((i) =>
                  ["median-age", "youth-share"].includes(i.key),
                ).map((ind) => {
                  const val = ind.series.find((s) => s.countryId === countryId);
                  return (
                    <div key={ind.key}>
                      <div className="flex items-baseline justify-between">
                        <p className="text-xs text-muted-foreground">{ind.label}</p>
                        <p className="num text-lg font-semibold text-forest">
                          {val ? `${val.value}${ind.unit === "%" ? "%" : ""}` : "—"}
                        </p>
                      </div>
                      <p className="num mt-0.5 text-[9px] text-muted-foreground/70">
                        {val ? ind.provenance : "No data in this record"}
                      </p>
                    </div>
                  );
                })}
              </div>
              <Link
                to="/indicators"
                className="group mt-4 inline-flex items-center gap-1 border-t border-border/70 pt-3 text-xs font-semibold text-forest"
              >
                <Database className="size-3.5" />
                All indicators
                <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </section>

            {/* Record gaps */}
            {profile && profile.recordGaps.length > 0 && (
              <section className="thin-frame rounded-xl bg-card p-5">
                <p className="eyebrow text-sand">Record gaps</p>
                <ul className="mt-3 space-y-2">
                  {profile.recordGaps.map((g) => (
                    <li key={g} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-sand" />
                      {g}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* National chronology */}
            <section>
              <p className="eyebrow flex items-center gap-1.5 text-violet-soft">
                <CalendarDays className="size-3.5" />
                National chronology
              </p>
              {nationalEvents.length > 0 ? (
                <ol className="mt-4 space-y-0">
                  {nationalEvents.map((e, i) => (
                    <li key={e.title} className="relative flex gap-4 pb-6 last:pb-0">
                      {i < nationalEvents.length - 1 && (
                        <span
                          aria-hidden
                          className="absolute top-2 left-[27px] h-[calc(100%-1rem)] w-px bg-border"
                        />
                      )}
                      <span className="num w-12 shrink-0 pt-0.5 text-right text-xs font-semibold text-forest">
                        {e.year}
                      </span>
                      <span
                        className={`z-10 mt-1 size-2.5 shrink-0 rounded-full ring-4 ring-paper ${
                          e.tone === "forest"
                            ? "bg-forest"
                            : e.tone === "violet"
                              ? "bg-violet"
                              : "bg-sand"
                        }`}
                      />
                      <div>
                        <p className="text-sm font-semibold tracking-tight">{e.title}</p>
                        <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                          {e.body}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="thin-frame mt-4 rounded-xl bg-card p-4 text-xs text-muted-foreground">
                  No national chronology events indexed yet.
                </p>
              )}
              <Link
                to="/timeline"
                className="group mt-2 inline-flex items-center gap-1 text-xs font-semibold text-forest"
              >
                Full continental chronology
                <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </section>
          </aside>
        </div>
      </main>
    </PageShell>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 px-5 py-3.5 sm:grid-cols-[170px_1fr] sm:gap-4">
      <dt className="num text-[10px] tracking-[0.14em] text-muted-foreground uppercase sm:pt-0.5">
        {label}
      </dt>
      <dd className="text-sm leading-relaxed text-foreground">{children}</dd>
    </div>
  );
}
