import { Link } from "react-router";
import { ArrowUpRight, CircleDashed, MapPinned, Microscope, Network } from "lucide-react";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { cn } from "@/lib/utils";

type Status = "Live" | "In build" | "Pipeline";

interface Project {
  id: string;
  title: string;
  status: Status;
  scope: string;
  body: string;
  regions: string[];
  icon: typeof MapPinned;
}

const PROJECTS: Project[] = [
  {
    id: "africa-atlas",
    title: "African Youth Policy Atlas",
    status: "Live",
    scope: "54 states",
    body: "The flagship dataset behind the observatory: one structured record per African state, mapping frameworks, institutions and participation mechanisms with dated, cited fields.",
    regions: ["East Africa", "West Africa", "Southern Africa"],
    icon: MapPinned,
  },
  {
    id: "seats-watch",
    title: "Reserved Seats Watch",
    status: "Live",
    scope: "Global register",
    body: "A running register of every national legislature with reserved youth or young-member seats — the quota designs, the electoral colleges that fill them, and documented turnover.",
    regions: ["Africa", "Asia", "Europe"],
    icon: Network,
  },
  {
    id: "council-audit",
    title: "Youth Council Statute Audit",
    status: "In build",
    scope: "12 states",
    body: "Line-by-line reading of the founding statutes of national youth councils: what membership rules, budgets and reporting duties the law actually assigns.",
    regions: ["West Africa", "East Africa"],
    icon: Microscope,
  },
  {
    id: "budget-monitor",
    title: "Youth Budget Monitor",
    status: "Pipeline",
    scope: "9 states",
    body: "Tracking whether youth agencies and funds receive, disburse and report money — the budgetary test that separates presence from influence.",
    regions: ["East Africa", "Southern Africa"],
    icon: CircleDashed,
  },
];

const STATUS_STYLE: Record<Status, string> = {
  Live: "bg-forest/10 text-forest ring-forest/25",
  "In build": "bg-violet/10 text-violet ring-violet/25",
  Pipeline: "bg-sand/30 text-[#6b5b34] ring-sand/60",
};

export default function Projects() {
  return (
    <PageShell>
      <PageIntro
        eyebrow="Projects"
        title="The Lab's running instruments."
        lede="Each project is a standing instrument that feeds the observatory — a dataset, a register, an audit — with a defined scope and a public status. Nothing here is decorative; every project ends in a record."
        accent="violet"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-2">
          {PROJECTS.map((p) => (
            <article
              key={p.id}
              className="thin-frame group flex flex-col rounded-xl bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_rgba(17,19,21,0.45)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-forest/6 text-forest">
                    <p.icon className="size-5" />
                  </span>
                  <div>
                    <h2 className="text-[15px] font-semibold tracking-tight">
                      {p.title}
                    </h2>
                    <p className="num text-[10px] tracking-[0.14em] text-muted-foreground uppercase">
                      {p.scope}
                    </p>
                  </div>
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase ring-1 ring-inset",
                    STATUS_STYLE[p.status],
                  )}
                >
                  {p.status}
                </span>
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                {p.body}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {p.regions.map((r) => (
                    <span
                      key={r}
                      className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-medium text-muted-foreground"
                    >
                      {r}
                    </span>
                  ))}
                </div>
                <Link
                  to="/observatory"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest opacity-70 transition-opacity hover:opacity-100"
                >
                  View data
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Pipeline band */}
        <div className="grain mt-12 overflow-hidden rounded-2xl bg-forest-deep text-paper">
          <div className="grid gap-8 p-8 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <p className="eyebrow text-sand">Project pipeline</p>
              <h2 className="mt-3 font-serif-display text-2xl leading-tight sm:text-3xl">
                Instruments move through the same lifecycle.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-paper/65">
                Live instruments publish into the observatory now. Projects in build
                have defined scopes and sources. Pipeline projects are scoped but not
                yet sourced — and are labelled accordingly.
              </p>
            </div>
            <ol className="space-y-3">
              {[
                ["Live", "Publishing records on a standing basis", "bg-forest"],
                ["In build", "Scope set, sources being verified", "bg-violet-soft"],
                ["Pipeline", "Scoped, awaiting sourcing capacity", "bg-sand"],
              ].map(([label, desc, dot]) => (
                <li
                  key={label}
                  className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3"
                >
                  <span className={cn("size-2.5 rounded-full", dot)} />
                  <span className="text-sm font-semibold tracking-tight">{label}</span>
                  <span className="ml-auto text-right text-xs text-paper/60">{desc}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
