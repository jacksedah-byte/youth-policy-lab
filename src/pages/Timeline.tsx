import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { RECORD_BY_ID } from "@/lib/mapData";
import { TIMELINE_EVENTS } from "@/lib/enriched";

const SCOPE_LABEL: Record<string, string> = {
  continental: "Continental",
  "sub-regional": "Sub-regional",
  national: "National",
};

const TONE_DOT: Record<string, string> = {
  forest: "bg-forest",
  violet: "bg-violet",
  sand: "bg-sand",
};

export default function Timeline() {
  return (
    <PageShell>
      <PageIntro
        eyebrow="Chronology"
        title="Fifty years of institutional design, one line."
        lede="Youth governance institutions were not built in one moment but accumulated across five decades — statutes, seats, funds and frameworks, each with a date. The chronology shows the accumulation; the observatory shows what it adds up to."
        accent="violet"
      />

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_280px]">
          {/* Timeline */}
          <ol className="relative">
            <span
              aria-hidden
              className="absolute top-2 bottom-2 left-[7px] w-px bg-border"
            />
            {TIMELINE_EVENTS.map((e) => (
              <li key={`${e.year}-${e.title}`} className="relative flex gap-6 pb-10 last:pb-0">
                <span
                  className={`z-10 mt-1.5 size-3.5 shrink-0 rounded-full ring-4 ring-paper ${
                    TONE_DOT[e.tone]
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <p className="num text-xl font-semibold tracking-tight text-forest">
                      {e.year}
                    </p>
                    <p className="num rounded-full bg-muted px-2 py-0.5 text-[9px] tracking-[0.12em] text-muted-foreground uppercase">
                      {SCOPE_LABEL[e.scope]}
                    </p>
                  </div>
                  <p className="mt-1.5 font-serif-display text-2xl leading-snug tracking-tight">
                    {e.title}
                  </p>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    {e.body}
                  </p>
                  {e.countryIds && e.countryIds.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {e.countryIds.map((id) => {
                        const rec = RECORD_BY_ID.get(id);
                        if (!rec) return null;
                        return (
                          <Link
                            key={id}
                            to={`/observatory/country/${id}`}
                            className="group inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:border-forest/40 hover:text-forest"
                          >
                            <span className="grid size-4 place-items-center rounded-[2px] bg-forest/8 text-[8px] font-bold text-forest uppercase">
                              {id}
                            </span>
                            {rec.name}
                            <ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-100" />
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {/* Legend / reading guide */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <div className="thin-frame rounded-xl bg-card p-5">
              <p className="eyebrow text-violet-soft">Reading the chronology</p>
              <ul className="mt-4 space-y-3 text-[13px] text-muted-foreground">
                <li className="flex items-start gap-2.5">
                  <span className="mt-1 size-2.5 shrink-0 rounded-full bg-forest" />
                  <span>
                    <strong className="font-medium text-foreground">Forest</strong> —
                    institution-building: statutes, councils, agencies founded.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1 size-2.5 shrink-0 rounded-full bg-violet" />
                  <span>
                    <strong className="font-medium text-foreground">Violet</strong> —
                    power design: seats, quotas, devolution, constitutional anchors.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="mt-1 size-2.5 shrink-0 rounded-full bg-sand" />
                  <span>
                    <strong className="font-medium text-foreground">Sand</strong> —
                    framework waves and review patterns across countries.
                  </span>
                </li>
              </ul>
            </div>
            <div className="thin-frame rounded-xl bg-card p-5">
              <p className="eyebrow text-sand">Why dates matter</p>
              <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                Framework age is one of the Lab's core indicators: a policy written
                in 2007 governs a demographic that did not exist when it was drafted.
                The chronology is how that gap becomes visible.
              </p>
              <Link
                to="/indicators"
                className="group mt-4 inline-flex items-center gap-1 text-xs font-semibold text-forest"
              >
                See framework age indicator
                <ArrowUpRight className="size-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </PageShell>
  );
}
