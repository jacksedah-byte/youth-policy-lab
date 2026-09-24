import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { WorldMap } from "@/components/map/PolicyMap";
import { REGION_LIST, RECORD_BY_ID, type Region } from "@/lib/mapData";
import { INDICATORS } from "@/lib/enriched";
import { cn } from "@/lib/utils";

/** Youth-share rows for the quantitative comparison table. */
const YOUTH_SHARE_ROWS = [
  ...(() => {
    const ind = INDICATORS.find((i) => i.key === "youth-share");
    if (!ind) return [];
    return ind.series.map((s) => ({
      countryId: s.countryId,
      value: s.value,
      name: RECORD_BY_ID.get(s.countryId)?.name ?? s.countryId.toUpperCase(),
      african: RECORD_BY_ID.get(s.countryId)?.region === "Africa",
    }));
  })(),
].sort((a, b) => b.value - a.value);

type Question = {
  key: string;
  label: string;
  hint: string;
  /** Region → short documented answer fragment. */
  answers: Partial<Record<Region, string>>;
};

const QUESTIONS: Question[] = [
  {
    key: "institution",
    label: "Dedicated youth ministry or agency",
    hint: "Does the state maintain a standing institution for youth policy?",
    answers: {
      Africa:
        "Common — dedicated ministries or agencies in Kenya, Nigeria, Ghana, South Africa and others; mandates and budgets vary widely.",
      Europe:
        "Mostly yes — youth ministries or directorates, often paired with national youth strategies.",
      Asia:
        "Mixed — several large states maintain youth ministries; others fold youth into sport or social portfolios.",
      "North America":
        "No dedicated federal youth ministry in the US; portfolio fragmented across agencies.",
      "Latin America & Caribbean":
        "Mostly yes — youth secretariats and institutes, with differing budgetary weight.",
      Oceania:
        "Portfolio-based; youth usually sits within a larger social portfolio.",
    },
  },
  {
    key: "seats",
    label: "Reserved seats for young people",
    hint: "Do youth hold quota or reserved legislative seats?",
    answers: {
      Africa:
        "Rare — Uganda reserves five parliamentary seats elected by electoral college; most states rely on the general franchise.",
      Europe: "Not a feature of national legislatures.",
      Asia: "Isolated cases; no regional pattern.",
      "North America": "No.",
      "Latin America & Caribbean":
        "Isolated youth quotas in candidate lists rather than reserved seats.",
      Oceania: "No.",
    },
  },
  {
    key: "budget",
    label: "Earmarked youth budget lines",
    hint: "Is participation backed by dedicated public money?",
    answers: {
      Africa:
        "Partial — youth enterprise and development funds exist (Kenya, Nigeria), but many frameworks lack costed plans.",
      Europe:
        "Generally yes — strategy frameworks with dedicated programme budgets.",
      Asia: "Mixed; several funds exist with uneven disbursement records.",
      "North America": "Grant programmes, not statutory budget lines.",
      "Latin America & Caribbean":
        "Institutes often hold small dedicated budgets.",
      Oceania: "Programme funding only.",
    },
  },
  {
    key: "review",
    label: "Framework review cadence",
    hint: "Are youth policies revisited on a cycle?",
    answers: {
      Africa:
        "Uneven — several frameworks under review in 2026; a number date from 2007–2019 without revision.",
      Europe: "Routine — multi-year strategies with scheduled evaluations.",
      Asia: "Mixed; review dates rarely statutory.",
      "North America": "No standing national cadence in the US.",
      "Latin America & Caribbean": "Cadence often tied to electoral cycles.",
      Oceania: "Periodic, non-statutory.",
    },
  },
];

const SHORT_LABEL: Record<Region, string> = {
  Africa: "Africa",
  Europe: "Europe",
  Asia: "Asia",
  "North America": "N. America",
  "Latin America & Caribbean": "Latin America",
  Oceania: "Oceania",
};

export default function RegionalComparisons() {
  const [searchParams, setSearchParams] = useSearchParams();
  const regionParam = searchParams.get("region") as Region | null;
  const [questionIdx, setQuestionIdx] = useState(0);

  const validRegion = regionParam && REGION_LIST.includes(regionParam) ? regionParam : null;
  const setRegion = (r: Region | null) => {
    const next = new URLSearchParams(searchParams);
    if (r) next.set("region", r);
    else next.delete("region");
    setSearchParams(next, { replace: true });
  };

  const question = QUESTIONS[questionIdx];

  const countsByRegion = useMemo(() => {
    const m = new Map<Region, { covered: number; partial: number }>();
    for (const r of REGION_LIST) m.set(r, { covered: 0, partial: 0 });
    for (const rec of RECORD_BY_ID.values()) {
      const entry = m.get(rec.region);
      if (!entry) continue;
      if (rec.availability === "covered") entry.covered += 1;
      else if (rec.availability === "partial") entry.partial += 1;
    }
    return m;
  }, []);

  return (
    <PageShell>
      <PageIntro
        eyebrow="Regional Comparisons"
        title="The same questions, asked of every region."
        lede="Comparison is the Lab's core discipline: identical questions about institutions, representation and money, posed to every region — with Africa in primary focus and the other five regions as the comparison set."
        accent="sand"
      />

      {/* Region selector + map */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="thin-frame rounded-xl bg-card p-3 sm:p-4">
            <WorldMap activeRegion={validRegion} />
          </div>

          <aside className="flex flex-col gap-3">
            <p className="eyebrow text-violet-soft">Isolate a region</p>
            {REGION_LIST.map((r) => {
              const counts = countsByRegion.get(r)!;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegion(validRegion === r ? null : r)}
                  className={cn(
                    "thin-frame rounded-lg bg-card px-4 py-3 text-left transition-all hover:-translate-y-px hover:shadow-[0_10px_26px_-20px_rgba(17,19,21,0.5)]",
                    validRegion === r && "ring-2 ring-violet/60",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold tracking-tight">
                      {SHORT_LABEL[r]}
                    </span>
                    <span className="num text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                      {r === "Africa" ? "Primary" : "Comparison"}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className={cn(
                          "h-full rounded-full",
                          r === "Africa" ? "bg-forest" : "bg-violet-soft",
                        )}
                        style={{
                          width: `${Math.min(100, counts.covered * 22 + counts.partial * 14)}%`,
                        }}
                      />
                    </div>
                    <span className="num text-[11px] text-muted-foreground">
                      {counts.covered}·{counts.partial}
                    </span>
                  </div>
                </button>
              );
            })}
            <p className="num text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
              Covered · partial records per region
            </p>
          </aside>
        </div>
      </section>

      {/* Question matrix */}
      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="eyebrow text-violet">Comparison matrix</p>
          <h2 className="mt-2 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight">
            Four institutional questions, six regions.
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Select a question to compare the documented regional answers. Answers are
            qualitative summaries of the records behind the observatory — not scores.
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-[300px_1fr]">
            <div className="flex flex-col gap-2" role="tablist" aria-label="Comparison questions">
              {QUESTIONS.map((q, i) => (
                <button
                  key={q.key}
                  role="tab"
                  aria-selected={questionIdx === i}
                  type="button"
                  onClick={() => setQuestionIdx(i)}
                  className={cn(
                    "rounded-lg border px-4 py-3.5 text-left text-sm font-medium transition-colors",
                    questionIdx === i
                      ? "border-forest bg-forest text-paper"
                      : "border-border bg-background text-foreground hover:border-sage/50",
                  )}
                >
                  <span className="num mr-2 text-[10px] opacity-70">
                    Q{i + 1}
                  </span>
                  {q.label}
                </button>
              ))}
            </div>

            <div className="overflow-hidden rounded-xl border border-border bg-background">
              <div className="border-b border-border bg-muted/60 px-5 py-3">
                <p className="text-sm font-semibold tracking-tight">{question.hint}</p>
              </div>
              <div className="divide-y divide-border/60">
                {REGION_LIST.map((r) => (
                  <div
                    key={r}
                    className={cn(
                      "grid gap-1 px-5 py-4 sm:grid-cols-[170px_1fr] sm:gap-4",
                      validRegion === r && "bg-violet/5",
                    )}
                  >
                    <dt className="flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-block size-2 rounded-full",
                          r === "Africa" ? "bg-forest" : "bg-violet-soft",
                        )}
                      />
                      <span className="text-sm font-semibold tracking-tight">
                        {SHORT_LABEL[r]}
                      </span>
                    </dt>
                    <dd className="text-sm leading-relaxed text-muted-foreground">
                      {question.answers[r]}
                    </dd>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quantitative comparison */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="eyebrow text-violet">Demographic context</p>
        <h2 className="mt-2 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight">
          Youth share of population, documented countries.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          The demographic backdrop to every institutional question above. Values are
          UN-modelled estimates carried with provenance on the{" "}
          <Link to="/indicators" className="font-medium text-forest underline underline-offset-2">
            indicators page
          </Link>
          ; they contextualise the records, they do not score them.
        </p>
        <div className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
          <div className="divide-y divide-border/60">
            {YOUTH_SHARE_ROWS.map((row) => (
              <Link
                key={row.countryId}
                to={`/observatory/country/${row.countryId}`}
                className="group grid gap-2 px-5 py-3.5 transition-colors hover:bg-muted/40 sm:grid-cols-[1fr_9rem_1fr] sm:items-center sm:gap-4"
              >
                <span className="flex items-center gap-2.5 text-sm font-medium tracking-tight group-hover:text-forest">
                  <span className="grid size-6 place-items-center rounded-[3px] bg-forest/8 text-[10px] font-bold text-forest uppercase">
                    {row.countryId}
                  </span>
                  {row.name}
                  <span
                    className={`num text-[9px] tracking-[0.12em] uppercase ${
                      row.african ? "text-forest/70" : "text-violet-soft"
                    }`}
                  >
                    {row.african ? "Primary" : "Comparison"}
                  </span>
                </span>
                <span className="num text-sm text-foreground">{row.value}%</span>
                <span className="hidden h-1.5 overflow-hidden rounded-full bg-muted sm:block">
                  <span
                    className={`block h-full rounded-full ${
                      row.african ? "bg-forest" : "bg-violet-soft"
                    }`}
                    style={{ width: `${(row.value / 34) * 100}%` }}
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Cross-link */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grain rounded-2xl bg-forest p-8 text-paper sm:p-10">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-serif-display text-2xl leading-tight sm:text-3xl">
                Compare countries, not just continents.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/70">
                The observatory carries the country-level records behind every cell
                of this matrix.
              </p>
            </div>
            <Link
              to="/observatory"
              className="shrink-0 rounded-md bg-sand px-5 py-2.5 text-sm font-semibold text-forest-deep transition-colors hover:bg-sand/90"
            >
              Open the Observatory
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
