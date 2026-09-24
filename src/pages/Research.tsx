import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, BookOpen, FileCheck2, ScrollText } from "lucide-react";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Kind = "Working paper" | "Methods brief" | "Comparative note" | "Data release";

interface Paper {
  id: string;
  kind: Kind;
  title: string;
  abstract: string;
  meta: string;
  date: string;
  tone: string;
  icon: typeof ScrollText;
}

const PAPERS: Paper[] = [
  {
    id: "reserved-seats",
    kind: "Working paper",
    title: "Reserved seats and the substance of youth representation",
    abstract:
      "Reserved seats are the strongest institutional guarantee of youth presence — and the easiest to hollow out. This paper compares the Ugandan electoral-college model with list-based systems to ask when presence converts into influence.",
    meta: "Uganda · Tanzania · Kenya · 14 pp.",
    date: "August 2026",
    tone: "text-forest",
    icon: ScrollText,
  },
  {
    id: "no-index",
    kind: "Methods brief",
    title: "Verifying youth policy records without inventing indices",
    abstract:
      "Why the Lab records policy status instead of composite scores, how records are sourced and dated, and why absence of evidence is published as a gap rather than estimated away.",
    meta: "Lab Methods Series · 6 pp.",
    date: "July 2026",
    tone: "text-violet",
    icon: BookOpen,
  },
  {
    id: "budget-question",
    kind: "Comparative note",
    title: "Youth agencies and the budget question",
    abstract:
      "Nine countries, one test: does the youth institution control money? A short comparison of agency mandates, fund capitalisation and disbursement records.",
    meta: "9-country comparison · 11 pp.",
    date: "June 2026",
    tone: "text-[#6b5b34]",
    icon: FileCheck2,
  },
  {
    id: "councils-statute",
    kind: "Working paper",
    title: "Youth councils between statute and practice",
    abstract:
      "National youth councils exist across the continent on paper. This paper traces what their founding statutes promise against documented budgets, staffing and meeting records.",
    meta: "6-country comparison · 18 pp.",
    date: "May 2026",
    tone: "text-forest",
    icon: ScrollText,
  },
  {
    id: "coverage-q2",
    kind: "Data release",
    title: "Observatory coverage update — Q2 2026",
    abstract:
      "Eleven new and revised African records, five partial records upgraded, and the full changelog behind the current map. Includes the source register for every changed field.",
    meta: "54-state register · changelog",
    date: "April 2026",
    tone: "text-violet",
    icon: BookOpen,
  },
  {
    id: "age-of-structures",
    kind: "Comparative note",
    title: "The age of youth structures",
    abstract:
      "From Nigeria's NYSC (1973) to Uganda's youth seats (1995) to Kenya's devolved county forums (2010s) — a short history of when African youth institutions were built, and what that timing explains.",
    meta: "Historical series · 9 pp.",
    date: "March 2026",
    tone: "text-[#6b5b34]",
    icon: FileCheck2,
  },
];

const KINDS: (Kind | "All")[] = ["All", "Working paper", "Methods brief", "Comparative note", "Data release"];

export default function Research() {
  const [kind, setKind] = useState<(typeof KINDS)[number]>("All");

  const papers = useMemo(
    () => (kind === "All" ? PAPERS : PAPERS.filter((p) => p.kind === kind)),
    [kind],
  );

  return (
    <PageShell>
      <PageIntro
        eyebrow="Research"
        title="Working papers, briefs and a public method."
        lede="The Lab publishes its reasoning, not just its results: how records are verified, why no scores are published, and what the comparative record shows when youth policy is taken seriously as an institution."
        accent="violet"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Tabs value={kind} onValueChange={(v) => setKind(v as (typeof KINDS)[number])}>
            <TabsList className="bg-muted">
              {KINDS.map((k) => (
                <TabsTrigger key={k} value={k}>
                  {k === "Comparative note" ? "Notes" : k === "Data release" ? "Data" : k === "Working paper" ? "Papers" : "Methods"}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <p className="num text-xs text-muted-foreground">
            {papers.length} publication{papers.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {papers.map((p) => (
            <article
              key={p.id}
              className="thin-frame group flex flex-col rounded-xl bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_rgba(17,19,21,0.45)]"
            >
              <div className="flex items-center justify-between">
                <p className={`eyebrow ${p.tone}`}>{p.kind}</p>
                <p.icon className="size-4 text-muted-foreground transition-colors group-hover:text-forest" />
              </div>
              <h2 className="mt-4 font-serif-display text-2xl leading-snug tracking-tight">
                {p.title}
              </h2>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {p.abstract}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
                <p className="num text-[11px] text-muted-foreground">
                  {p.meta} · {p.date}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-forest opacity-0 transition-opacity group-hover:opacity-100">
                  Read
                  <ArrowUpRight className="size-3.5" />
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Method standards */}
        <div className="grain mt-14 rounded-2xl bg-forest-deep p-8 text-paper sm:p-10">
          <p className="eyebrow text-sand">Method standards</p>
          <h2 className="mt-3 max-w-2xl font-serif-display text-2xl leading-tight sm:text-3xl">
            Four rules every record obeys.
          </h2>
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
                b: "The Lab records where a framework sits in the policy cycle. It publishes no composite indices.",
              },
              {
                n: "03",
                t: "Dated forever",
                b: "Every record carries a last-updated stamp. Older records are candidates for review, not silent truths.",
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
          <Link
            to="/observatory"
            className="mt-8 inline-block rounded-md bg-sand px-5 py-2.5 text-sm font-semibold text-forest-deep transition-colors hover:bg-sand/90"
          >
            See the standards applied in the Observatory
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
