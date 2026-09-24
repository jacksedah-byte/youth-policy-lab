import { useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowRight, Compass, Flag, Target } from "lucide-react";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { AfricaMap } from "@/components/map/PolicyMap";
import { Button } from "@/components/ui/button";
import { COVERAGE, RECORD_BY_ID } from "@/lib/mapData";

const TIMELINE = [
  {
    year: "Phase I",
    title: "Frame the question",
    body: "Define what participation means institutionally — voice, presence, influence, co-decision — and reject score-based shortcuts.",
  },
  {
    year: "Phase II",
    title: "Build the Africa record",
    body: "Structured country records from cited public sources: frameworks, institutions, mechanisms and their documented limits.",
  },
  {
    year: "Phase III",
    title: "Widen the comparison set",
    body: "Partial records across five other regions, so African systems are never described in a vacuum.",
  },
  {
    year: "Phase IV",
    title: "Open the observatory",
    body: "Publish the maps, the tracker and the method — gaps included — for researchers, institutions and young people themselves.",
  },
];

export default function About() {
  const [searchParams] = useSearchParams();
  const preselected = searchParams.get("country");

  const highlightedRecord = useMemo(
    () => (preselected ? RECORD_BY_ID.get(preselected) : undefined),
    [preselected],
  );

  return (
    <PageShell>
      <PageIntro
        eyebrow="About the Lab"
        title="Evidence on youth participation, built to be checked."
        lede="The Youth Policy & Governance Lab exists because the debate about young people in governance is full of assertion and thin on verifiable record. We publish what can be cited, mark what cannot, and let the gaps speak."
        accent="sage"
      />

      {/* Principles */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Compass,
              title: "A laboratory, not a campaign",
              body: "The Lab studies how participation works as an institutional fact — mechanisms, mandates, budgets — rather than advocating from the data it holds.",
            },
            {
              icon: Target,
              title: "Comparative by construction",
              body: "African records sit inside a six-region comparison set. No system is described only by reference to itself.",
            },
            {
              icon: Flag,
              title: "Honest about absence",
              body: "Where no verified record exists, the map goes grey. Silence in the data is reported, labelled and dated — never interpolated.",
            },
          ].map((p) => (
            <div key={p.title} className="thin-frame rounded-xl bg-card p-6">
              <p.icon className="size-5 text-violet" />
              <p className="mt-3 text-[15px] font-semibold tracking-tight">{p.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Timeline + mini map */}
      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <p className="eyebrow text-violet">How the Lab works</p>
            <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight">
              Four phases, one standard of evidence.
            </h2>
            <ol className="mt-8 space-y-0">
              {TIMELINE.map((t, i) => (
                <li key={t.year} className="relative flex gap-5 pb-8 last:pb-0">
                  {i < TIMELINE.length - 1 && (
                    <span
                      aria-hidden
                      className="absolute top-8 left-[13px] h-[calc(100%-2rem)] w-px bg-border"
                    />
                  )}
                  <span className="num z-10 grid size-7 shrink-0 place-items-center rounded-full bg-forest text-[10px] font-semibold text-paper">
                    {i + 1}
                  </span>
                  <div>
                    <p className="num text-[10px] tracking-[0.16em] text-violet-soft uppercase">
                      {t.year}
                    </p>
                    <p className="mt-1 text-[15px] font-semibold tracking-tight">
                      {t.title}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                      {t.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col justify-center">
            <div className="thin-frame grain overflow-hidden rounded-xl bg-forest-deep p-4 text-paper">
              <p className="num px-1 pb-2 text-[10px] tracking-[0.16em] text-paper/60 uppercase">
                {highlightedRecord
                  ? `Record preview — ${highlightedRecord.name}`
                  : "The working map"}
              </p>
              <AfricaMap interactive={false} className="px-1 pb-2" />
              <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center">
                <div>
                  <p className="num text-xl font-semibold text-sand">
                    {COVERAGE.covered}
                  </p>
                  <p className="text-[10px] leading-tight text-paper/55">
                    structured records
                  </p>
                </div>
                <div>
                  <p className="num text-xl font-semibold text-violet-soft">
                    {COVERAGE.partial}
                  </p>
                  <p className="text-[10px] leading-tight text-paper/55">
                    partial records
                  </p>
                </div>
                <div>
                  <p className="num text-xl font-semibold text-paper/80">
                    {COVERAGE.totalAfrica}
                  </p>
                  <p className="text-[10px] leading-tight text-paper/55">
                    states mapped
                  </p>
                </div>
              </div>
            </div>
            <Button
              asChild
              variant="outline"
              className="mt-4 border-forest/30 text-forest hover:bg-forest/5 hover:text-forest"
            >
              <Link to="/observatory">
                Open the live observatory
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* FAQ-ish editorial */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <p className="eyebrow text-violet">Questions the Lab expects</p>
        <div className="mt-8 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {[
            {
              q: "Why no scores or rankings?",
              a: "Composite indices hide the assumptions that produce them. The Lab records what a framework is called, which institution carries it and what stage it has reached — checkable facts a reader can trace.",
            },
            {
              q: "What counts as a 'partial' record?",
              a: "A country where some fields are verified — a framework name, an institution — but the rest could not be confirmed from public sources. Partial records are purple on the map and dated like any other.",
            },
            {
              q: "Who is this for?",
              a: "Researchers who need comparable starting points, institutions that design participation mechanisms, and young people who want to see exactly how their country's arrangements compare.",
            },
            {
              q: "How often are records revised?",
              a: "Continuously. Each record carries its last-updated date; the tracker's changelog in the Research section lists every field-level change by quarter.",
            },
          ].map((f) => (
            <div key={f.q}>
              <p className="font-serif-display text-xl leading-snug text-foreground">
                {f.q}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
            </div>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
