import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { COUNTRIES, type CountryRecord } from "@/lib/mapData";
import { RESERVED_SEATS_REGISTER } from "@/lib/enriched";

type MechanismType =
  | "National youth council"
  | "Reserved seats"
  | "Youth agency or fund"
  | "Consultative forums";

const MECHANISMS: {
  key: MechanismType;
  title: string;
  rung: string;
  rungTone: string;
  body: string;
}[] = [
  {
    key: "National youth council",
    title: "National youth councils",
    rung: "Rung 2 · Presence",
    rungTone: "bg-violet/10 text-violet ring-violet/25",
    body: "Standing statutory bodies that give young people a permanent institutional seat — with real power varying widely between statute and practice.",
  },
  {
    key: "Reserved seats",
    title: "Reserved political seats",
    rung: "Rung 4 · Co-decision",
    rungTone: "bg-forest/10 text-forest ring-forest/20",
    body: "Quotas and reserved parliamentary or council seats. The rarest mechanism — and the clearest institutional transfer of decision power.",
  },
  {
    key: "Youth agency or fund",
    title: "Youth agencies & funds",
    rung: "Rung 3 · Influence",
    rungTone: "bg-sand/30 text-[#6b5b34] ring-sand/60",
    body: "Dedicated agencies and earmarked funds translate participation into budgets, programmes and delivery capacity.",
  },
  {
    key: "Consultative forums",
    title: "Consultative forums",
    rung: "Rung 1 · Voice",
    rungTone: "bg-muted text-muted-foreground ring-border",
    body: "Hearings, dialogues and ad-hoc consultations — the most common mechanism, and the easiest to convene without conceding influence.",
  },
];

function matches(rec: CountryRecord, key: MechanismType): boolean {
  const text = (rec.participationMechanisms ?? []).join(" ").toLowerCase();
  switch (key) {
    case "National youth council":
      return text.includes("council") || text.includes("parliament");
    case "Reserved seats":
      return text.includes("reserved") || text.includes("seat");
    case "Youth agency or fund":
      return text.includes("fund") || text.includes("agency") || text.includes("enterprise") || text.includes("authority");
    case "Consultative forums":
      return text.includes("forum") || text.includes("consult") || text.includes("dialogue") || text.includes("delegate");
  }
}

export default function YouthParticipation() {
  const [tab, setTab] = useState<MechanismType>("National youth council");
  const active = MECHANISMS.find((m) => m.key === tab)!;

  const matched = useMemo(() => COUNTRIES.filter((c) => matches(c, tab)), [tab]);

  return (
    <PageShell>
      <PageIntro
        eyebrow="Youth Participation"
        title="Four rungs from voice to co-decision."
        lede="Participation is not one thing. The Lab distinguishes mechanisms that give young people a voice, a presence, an influence, and finally a vote — and records which of the four each country's arrangements actually provide."
        accent="sage"
      />

      {/* The ladder */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-3 md:grid-cols-4">
          {MECHANISMS.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => setTab(m.key)}
              className={`thin-frame rounded-xl bg-card p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-20px_rgba(17,19,21,0.5)] ${
                tab === m.key ? "ring-2 ring-forest/50" : ""
              }`}
            >
              <span
                className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide ring-1 ring-inset ${m.rungTone}`}
              >
                {m.rung}
              </span>
              <p className="mt-3 font-serif-display text-xl leading-tight">{m.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.body}</p>
              <p className="num mt-4 flex items-center gap-1 text-[11px] text-forest">
                View countries
                <ArrowRight className="size-3" />
              </p>
            </button>
          ))}
        </div>

        {/* Detail panel */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="grain flex flex-col justify-between rounded-xl bg-forest-deep p-7 text-paper">
            <div>
              <p className="eyebrow text-sand">{active.rung}</p>
              <h2 className="mt-3 font-serif-display text-3xl leading-tight">
                {active.title}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-paper/70">{active.body}</p>
            </div>
            <div className="mt-8 border-t border-white/10 pt-5">
              <p className="num text-[10px] tracking-[0.16em] text-paper/50 uppercase">
                Countries with documented mechanisms
              </p>
              <p className="num mt-1 text-4xl font-semibold text-sand">
                {matched.length}
                <span className="ml-2 text-sm font-normal text-paper/50">
                  of {COUNTRIES.filter((c) => c.availability !== "unavailable").length} tracked
                </span>
              </p>
            </div>
          </div>

          <div className="thin-frame overflow-hidden rounded-xl bg-card">
            <div className="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
              <p className="eyebrow text-violet-soft">Documented mechanisms</p>
              <Link
                to="/observatory"
                className="text-xs font-medium text-forest underline-offset-2 hover:underline"
              >
                Open in observatory
              </Link>
            </div>
            <ul className="max-h-96 divide-y divide-border/60 overflow-y-auto">
              {matched.map((c) => (
                <li key={c.id} className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      to={`/observatory?country=${c.id}`}
                      className="text-sm font-semibold tracking-tight text-foreground hover:text-forest"
                    >
                      {c.name}
                    </Link>
                    <span className="num text-[10px] tracking-wide text-muted-foreground uppercase">
                      {c.subRegion}
                    </span>
                  </div>
                  <ul className="mt-1.5 space-y-1">
                    {(c.participationMechanisms ?? []).map((m) => (
                      <li key={m} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <span className="mt-1.5 size-1 shrink-0 rounded-full bg-violet" />
                        {m}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
              {matched.length === 0 && (
                <li className="px-5 py-8 text-sm text-muted-foreground">
                  No structured records document this mechanism type yet — the gap
                  itself is reported.
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Method note */}
        <div className="thin-frame mt-8 rounded-xl bg-card p-6">
          <p className="eyebrow text-violet">How to read this</p>
          <div className="mt-3 grid gap-6 text-sm leading-relaxed text-muted-foreground md:grid-cols-3">
            <p>
              <strong className="font-medium text-foreground">Mechanisms, not vibes.</strong>{" "}
              A country appears under a rung only when its record names a concrete
              institutional mechanism — a statute, a council, a fund, a quota.
            </p>
            <p>
              <strong className="font-medium text-foreground">Higher is rarer.</strong>{" "}
              Mechanisms on rung four are the rarest. Most documented participation
              clusters on rungs one and two.
            </p>
            <p>
              <strong className="font-medium text-foreground">Records beat recall.</strong>{" "}
              Mechanism lists reflect cited public sources at the record's last-updated
              date. This page intentionally publishes no composite participation index.
            </p>
          </div>
        </div>

        {/* Reserved seats register */}
        <div className="mt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-violet">Reserved Seats Watch</p>
              <h2 className="mt-2 max-w-2xl font-serif-display text-3xl leading-tight tracking-tight">
                Every documented youth-seat design, side by side.
              </h2>
            </div>
            <Link
              to="/research"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-forest"
            >
              Read the working paper
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
            <div className="hidden grid-cols-[1fr_1.6fr_1.4fr_0.6fr_1fr] gap-4 border-b border-border bg-muted/60 px-5 py-3 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase md:grid">
              <span>Country</span>
              <span>Design</span>
              <span>Legal basis</span>
              <span>Since</span>
              <span>Sub-national</span>
            </div>
            <div className="divide-y divide-border/60">
              {RESERVED_SEATS_REGISTER.map((r) => (
                <div
                  key={r.countryId}
                  className="grid gap-1.5 px-5 py-4 md:grid-cols-[1fr_1.6fr_1.4fr_0.6fr_1fr] md:items-center md:gap-4"
                >
                  <Link
                    to={`/observatory/country/${r.countryId}`}
                    className="flex items-center gap-2.5 text-sm font-semibold tracking-tight hover:text-forest"
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-[3px] bg-forest/8 text-[10px] font-bold text-forest uppercase">
                      {r.countryId}
                    </span>
                    {r.country}
                  </Link>
                  <span className="text-sm text-foreground">{r.design}</span>
                  <span className="text-sm text-muted-foreground">{r.legalBasis}</span>
                  <span className="num text-sm text-forest">{r.since}</span>
                  <span className="text-sm text-muted-foreground">{r.subNational}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            The register records design facts, not effectiveness judgements. A
            reserved seat is the strongest transfer of decision power in the record
            set — and, as the working paper documents, the easiest to hollow out.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
