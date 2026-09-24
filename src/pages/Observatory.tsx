import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useMutation, useQuery } from "convex/react";
import {
  Map as MapIcon,
  Table2,
  ExternalLink,
  Eye,
  EyeOff,
  Search,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { AfricaMap, WorldMap } from "@/components/map/PolicyMap";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import {
  COUNTRIES,
  GLOBAL_COUNTRIES,
  RECORD_BY_ID,
  type CountryRecord,
} from "@/lib/mapData";

type SubRegionName = NonNullable<CountryRecord["subRegion"]>;

const SUBREGION_ORDER: SubRegionName[] = [
  "North Africa",
  "West Africa",
  "Central Africa",
  "East Africa",
  "Southern Africa",
];

const QUALITY_LABEL: Record<string, string> = {
  verified: "Verified",
  "partially-verified": "Partially verified",
  "source-unavailable": "Source unavailable",
  "under-review": "Under review",
};

export default function Observatory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedId = searchParams.get("country");
  const [view, setView] = useState<"africa" | "world">("africa");
  const [query, setQuery] = useState("");
  const [subRegion, setSubRegion] = useState<SubRegionName | null>(null);

  // Watchlist — Convex-backed for signed-in users.
  const { isAuthenticated } = useAuth();
  const watchRows = useQuery(api.watchlist.list, isAuthenticated ? {} : "skip");
  const addWatch = useMutation(api.watchlist.add);
  const removeWatch = useMutation(api.watchlist.remove);
  const watchedIds = useMemo(
    () => new Set((watchRows ?? []).map((r) => r.countryId)),
    [watchRows],
  );

  const toggleWatch = async (countryId: string) => {
    try {
      if (watchedIds.has(countryId)) await removeWatch({ countryId });
      else await addWatch({ countryId });
    } catch (error) {
      console.error("Watchlist update failed:", error);
    }
  };

  const selectCountry = (id: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (id) next.set("country", id);
    else next.delete("country");
    setSearchParams(next, { replace: true });
  };

  const handleMapClick = (rec: CountryRecord | undefined, id: string) => {
    selectCountry(rec ? id : null);
  };

  const selected = selectedId ? RECORD_BY_ID.get(selectedId) : undefined;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COUNTRIES.filter((c) => {
      if (subRegion && c.subRegion !== subRegion) return false;
      if (!q) return c.availability !== "unavailable";
      return (
        c.name.toLowerCase().includes(q) ||
        (c.policyName ?? "").toLowerCase().includes(q)
      );
    });
  }, [query, subRegion]);

  const partials = useMemo(
    () =>
      GLOBAL_COUNTRIES.filter((c) => c.availability === "partial").slice(0, 6),
    [],
  );

  return (
    <PageShell>
      <PageIntro
        eyebrow="Observatory"
        title="The state of youth policy, country by country."
        lede="Structured records for African youth policy frameworks — what exists, what stage it has reached, and which institutions carry it — with a comparison set spanning five other regions. Grey countries are known gaps, not omissions."
        accent="violet"
      />

      {/* Map workspace */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={view}
            onValueChange={(v) => setView(v as "africa" | "world")}
          >
            <TabsList className="bg-muted">
              <TabsTrigger value="africa" className="gap-1.5">
                <MapIcon className="size-3.5" /> Africa
              </TabsTrigger>
              <TabsTrigger value="world" className="gap-1.5">
                <Table2 className="size-3.5" /> World
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="relative">
            <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search countries or frameworks…"
              className="w-64 pl-9"
            />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          {/* Map panel */}
          <div className="thin-frame overflow-hidden rounded-xl bg-card">
            {view === "africa" ? (
              <div className="p-3 sm:p-4">
                <AfricaMap
                  selectedId={selectedId}
                  onCountryClick={handleMapClick}
                  subRegionHighlight={subRegion}
                />
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSubRegion(null)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      subRegion === null
                        ? "bg-forest text-paper"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    All regions
                  </button>
                  {SUBREGION_ORDER.map((sr) => (
                    <button
                      key={sr}
                      type="button"
                      onClick={() => setSubRegion(subRegion === sr ? null : sr)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        subRegion === sr
                          ? "bg-violet text-paper"
                          : "bg-muted text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {sr}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-3 sm:p-4">
                <WorldMap
                  selectedId={selectedId}
                  onCountryClick={handleMapClick}
                />
              </div>
            )}
          </div>

          {/* Detail panel */}
          <aside className="flex flex-col gap-4">
            {selected ? (
              <CountryDetail
                rec={selected}
                onClear={() => selectCountry(null)}
                watched={watchedIds.has(selected.id)}
                onToggleWatch={() => void toggleWatch(selected.id)}
                signedIn={isAuthenticated}
              />
            ) : (
              <div className="thin-frame rounded-xl bg-card p-5">
                <p className="eyebrow text-violet-soft">Country record</p>
                <p className="mt-3 font-serif-display text-2xl leading-tight">
                  Select a country
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Click any shaded country on the map — or pick from the list below —
                  to open its youth policy record.
                </p>
              </div>
            )}

            {/* Coverage legend */}
            <div className="thin-frame rounded-xl bg-card p-5">
              <p className="eyebrow text-violet-soft">Reading the map</p>
              <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
                <li className="flex items-start gap-2.5">
                  <span className="mt-1 inline-block size-2.5 shrink-0 rounded-[2px] bg-forest" />
                  <span>
                    <strong className="font-medium text-foreground">Forest</strong> —
                    implemented or adopted framework with a structured record.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1 inline-block size-2.5 shrink-0 rounded-[2px] bg-violet" />
                  <span>
                    <strong className="font-medium text-foreground">Violet</strong> —
                    partial record; some fields verified, rest unavailable.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1 inline-block size-2.5 shrink-0 rounded-[2px] bg-[#E7E7E2] ring-1 ring-border" />
                  <span>
                    <strong className="font-medium text-foreground">Grey</strong> — no
                    verified record yet. The gap is the finding.
                  </span>
                </li>
              </ul>
            </div>

            {/* Country list */}
            <div className="thin-frame flex-1 overflow-hidden rounded-xl bg-card">
              <div className="border-b border-border/70 px-5 py-3.5">
                <p className="eyebrow text-violet-soft">
                  African records {subRegion ? `· ${subRegion}` : ""}
                </p>
              </div>
              <ul className="max-h-80 divide-y divide-border/60 overflow-y-auto">
                {filtered.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => selectCountry(c.id)}
                      className={`group flex w-full items-center justify-between px-5 py-3 text-left transition-colors hover:bg-muted/60 ${
                        selectedId === c.id ? "bg-forest/6" : ""
                      }`}
                    >
                      <span>
                        <span className="block text-sm font-medium tracking-tight group-hover:text-forest">
                          {c.name}
                        </span>
                        <span className="num block text-[10px] tracking-wide text-muted-foreground uppercase">
                          {c.subRegion}
                        </span>
                      </span>
                      <span
                        className={`size-2.5 shrink-0 rounded-[2px] ${
                          c.availability === "covered"
                            ? "bg-forest"
                            : c.availability === "partial"
                              ? "bg-violet"
                              : "bg-muted-foreground/30"
                        }`}
                        aria-label={c.availability}
                      />
                    </button>
                  </li>
                ))}
                {filtered.length === 0 && (
                  <li className="px-5 py-6 text-sm text-muted-foreground">
                    No records match “{query}”.
                  </li>
                )}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* Comparison set teaser */}
      <section className="border-t border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-violet">Comparison set</p>
              <h2 className="mt-2 font-serif-display text-2xl tracking-tight sm:text-3xl">
                Partial records outside Africa
              </h2>
            </div>
            <Button asChild variant="outline" className="border-forest/30 text-forest hover:bg-forest/5 hover:text-forest">
              <Link to="/regional-comparisons">Compare regions</Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {partials.map((c) => (
              <Link
                key={c.id}
                to={`/observatory?country=${c.id}`}
                className="thin-frame group rounded-xl bg-background p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-22px_rgba(17,19,21,0.5)]"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold tracking-tight">{c.name}</p>
                  <ExternalLink className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <p className="num mt-1 text-[10px] tracking-[0.14em] text-violet-soft uppercase">
                  {c.region}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {c.policyName ?? "Record under verification"}
                </p>
                <p className="num mt-3 text-[10px] text-muted-foreground">
                  {QUALITY_LABEL[c.quality ?? "under-review"]}
                  {c.lastUpdated ? ` · ${c.lastUpdated}` : ""}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}

/* ------------------------------------------------------------------ */
/* Country detail card                                                 */
/* ------------------------------------------------------------------ */

function CountryDetail({
  rec,
  onClear,
  watched,
  onToggleWatch,
  signedIn,
}: {
  rec: CountryRecord;
  onClear: () => void;
  watched: boolean;
  onToggleWatch: () => void;
  signedIn: boolean;
}) {
  const unavailable = rec.availability === "unavailable";

  return (
    <div className="thin-frame rounded-xl bg-card">
      <div className="flex items-start justify-between gap-3 border-b border-border/70 bg-forest px-5 py-4 text-paper">
        <div>
          <p className="num text-[10px] tracking-[0.16em] text-sand/90 uppercase">
            {rec.subRegion ?? rec.region}
          </p>
          <p className="mt-0.5 font-serif-display text-2xl leading-tight">{rec.name}</p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {signedIn ? (
            <button
              type="button"
              onClick={onToggleWatch}
              aria-pressed={watched}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                watched
                  ? "bg-sand text-forest-deep"
                  : "text-paper/80 hover:bg-white/10 hover:text-paper"
              }`}
            >
              {watched ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
              {watched ? "Tracking" : "Track"}
            </button>
          ) : (
            <Link
              to={`/auth?returnTo=${encodeURIComponent(`/observatory?country=${rec.id}`)}`}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-paper/80 transition-colors hover:bg-white/10 hover:text-paper"
            >
              <EyeOff className="size-3.5" />
              Track
            </Link>
          )}
          <button
            type="button"
            onClick={onClear}
            className="rounded-md px-2 py-1 text-xs text-paper/70 transition-colors hover:bg-white/10 hover:text-paper"
          >
            Clear
          </button>
        </div>
      </div>

      {unavailable ? (
        <div className="p-5">
          <p className="inline-flex rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground ring-1 ring-border ring-inset">
            Data unavailable
          </p>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            No verified record exists in the observatory yet for {rec.name}. The Lab
            reports this gap rather than estimating — new records are added only when
            public sources can be cited.
          </p>
        </div>
      ) : (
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
          <Row label="Framework">
            {rec.policyName ?? "—"}
          </Row>
          <Row label="Lead institution">
            {rec.institution ?? "Not yet verified"}
          </Row>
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
            <Row label="Political representation">
              {rec.politicalRepresentation}
            </Row>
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
          <Row label="Documents indexed">
            <span className="num">{rec.documents ?? 0}</span>
          </Row>
          <Row label="Last updated">
            <span className="num">{rec.lastUpdated ?? "—"}</span>
          </Row>
        </dl>
      )}
      <div className="border-t border-border/70 p-4">
        <Button
          asChild
          className="w-full bg-forest text-paper hover:bg-forest-deep"
        >
          <Link to={`/observatory/country/${rec.id}`}>
            Open full country profile
            <ExternalLink className="ml-1.5 size-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 px-5 py-3.5 sm:grid-cols-[150px_1fr] sm:gap-4">
      <dt className="num text-[10px] tracking-[0.14em] text-muted-foreground uppercase sm:pt-0.5">
        {label}
      </dt>
      <dd className="text-sm leading-relaxed text-foreground">{children}</dd>
    </div>
  );
}
