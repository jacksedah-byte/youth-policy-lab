import { Link } from "react-router";
import { ArrowUpRight } from "lucide-react";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import {
  CHANGELOG,
  FIELD_DEFS,
  LIMITATIONS,
  METHODOLOGY_STEPS,
  QUALITY_SCALE,
} from "@/lib/enriched";

const TONE_DOT: Record<string, string> = {
  forest: "bg-forest",
  violet: "bg-violet",
  sand: "bg-sand",
};

export default function Methodology() {
  return (
    <PageShell>
      <PageIntro
        eyebrow="Methodology"
        title="How a record earns its place on the map."
        lede="The Lab's claims are only as strong as the process behind them. This page is that process, written out: what each field means, how it gets filled, what the quality marks say, where the method stops — and everything that changed, dated."
        accent="violet"
      />

      {/* Standards */}
      <section className="border-b border-border/70 bg-forest-deep text-paper">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="eyebrow text-sand">The four rules</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                n: "01",
                t: "Cited or absent",
                b: "A field is filled only when a public source can be named. Otherwise the field stays empty and the record says so.",
              },
              {
                n: "02",
                t: "Status, not scores",
                b: "The Lab records where a framework sits in the policy cycle. It publishes no composite indices and no rankings.",
              },
              {
                n: "03",
                t: "Dated forever",
                b: "Every record carries a last-updated stamp. Older records become review candidates, never silent truths.",
              },
              {
                n: "04",
                t: "Gaps are findings",
                b: "A grey country on the map is a reported absence of verified evidence — itself a result.",
              },
            ].map((r) => (
              <div key={r.n} className="border-t border-white/15 pt-4">
                <p className="num text-xs text-sand">{r.n}</p>
                <p className="mt-2 text-sm font-semibold tracking-tight">{r.t}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-paper/65">{r.b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
        {/* Workflow */}
        <section className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow text-violet">Verification workflow</p>
            <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight">
              Five steps between a rumour and a record.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Every structured record passes through the same sequence. The sequence
              is boring on purpose: boring is what reproducibility feels like.
            </p>
          </div>
          <ol className="space-y-0">
            {METHODOLOGY_STEPS.map((s, i) => (
              <li key={s.n} className="relative flex gap-5 pb-8 last:pb-0">
                {i < METHODOLOGY_STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute top-8 left-[13px] h-[calc(100%-2rem)] w-px bg-border"
                  />
                )}
                <span className="num z-10 grid size-7 shrink-0 place-items-center rounded-full bg-forest text-[10px] font-semibold text-paper">
                  {i + 1}
                </span>
                <div>
                  <p className="text-[15px] font-semibold tracking-tight">{s.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {s.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Field definitions */}
        <section>
          <p className="eyebrow text-violet">Field definitions</p>
          <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight">
            What fills a field, and what leaves it empty.
          </h2>
          <div className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
            {FIELD_DEFS.map((f) => (
              <div
                key={f.field}
                className="grid gap-3 border-b border-border/60 p-5 last:border-0 md:grid-cols-[180px_1fr_1fr]"
              >
                <p className="num text-xs font-semibold text-forest">{f.field}</p>
                <div>
                  <p className="num text-[9px] tracking-[0.14em] text-muted-foreground uppercase">
                    Definition
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-foreground">
                    {f.definition}
                  </p>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="num text-[9px] tracking-[0.14em] text-forest/80 uppercase">
                      Fills when
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                      {f.fills}
                    </p>
                  </div>
                  <div>
                    <p className="num text-[9px] tracking-[0.14em] text-sand uppercase">
                      Stays empty when
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                      {f.staysEmpty}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quality scale */}
        <section>
          <p className="eyebrow text-violet">Quality scale</p>
          <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight">
            Four marks, honestly applied.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUALITY_SCALE.map((q) => (
              <div key={q.label} className="thin-frame rounded-xl bg-card p-5">
                <p className="flex items-center gap-2">
                  <span className={`size-2.5 rounded-full ${TONE_DOT[q.color]}`} />
                  <span className="num text-xs font-semibold text-foreground">
                    {q.label}
                  </span>
                </p>
                <p className="mt-2.5 text-[13px] leading-relaxed text-muted-foreground">
                  {q.definition}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Limitations */}
        <section className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow text-sand">Limitations</p>
            <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight">
              What this platform cannot tell you.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
              Stating limits is not a disclaimer; it is part of the finding. Read
              these before citing any record.
            </p>
          </div>
          <ul className="space-y-3">
            {LIMITATIONS.map((l, i) => (
              <li
                key={i}
                className="thin-frame flex items-start gap-3.5 rounded-xl bg-card p-4 text-sm leading-relaxed text-muted-foreground"
              >
                <span className="num mt-0.5 shrink-0 text-xs font-semibold text-sand">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {l}
              </li>
            ))}
          </ul>
        </section>

        {/* Changelog */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-violet">Changelog</p>
              <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight">
                Every change, dated and public.
              </h2>
            </div>
            <Link
              to="/documents"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest"
            >
              Source register
              <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {CHANGELOG.map((entry) => (
              <div key={entry.date} className="thin-frame rounded-xl bg-card p-5">
                <p className="num text-xs font-semibold tracking-wide text-forest uppercase">
                  {entry.date}
                </p>
                <ul className="mt-3 space-y-2">
                  {entry.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <span className="mt-1.5 size-1 shrink-0 rounded-full bg-violet" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </main>
    </PageShell>
  );
}
