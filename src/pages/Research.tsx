import { Link } from "react-router";
import { useQuery } from "convex/react";
import { ArrowRight, Compass, Globe2, Layers, Radar } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { APPROACH, CLUSTERS, INSTITUTION, PROGRAMMES } from "@/lib/institution";
import {
  Callout,
  EmptyList,
  PublicationCard,
  SectionHead,
} from "@/components/institutional/Kit";

export default function Research() {
  const latest = useQuery(api.content.listPublications, { limit: 3 });
  const projects = useQuery(api.content.listProjects, { status: "active" });

  return (
    <PageShell>
      <PageIntro
        eyebrow="Research"
        title="Four clusters. Nine programmes. One standard of evidence."
        lede={INSTITUTION.descriptor}
      />

      <section className="border-b border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="Research architecture"
            title="How the Lab organises its intellectual work."
            lede="Each programme carries a mandate, standing research questions, priority themes and a defined set of outputs. Programmes are the unit of authorship, review and publication."
          />
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {CLUSTERS.map((cluster) => (
              <div key={cluster.id} className="thin-frame rounded-xl bg-paper p-6">
                <div className="flex items-center justify-between">
                  <p className="eyebrow text-violet">{cluster.short}</p>
                  <span className="num text-[10px] text-muted-foreground">
                    {cluster.programmes.length} programme{cluster.programmes.length === 1 ? "" : "s"}
                  </span>
                </div>
                <h3 className="mt-2 font-serif-display text-2xl leading-snug tracking-tight">
                  {cluster.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {cluster.summary}
                </p>
                <ul className="mt-4 space-y-1.5 border-t border-border/70 pt-4">
                  {PROGRAMMES.filter((p) => p.clusterId === cluster.id).map((p) => (
                    <li key={p.slug}>
                      <Link
                        to={`/research/${p.slug}`}
                        className="flex items-center justify-between gap-2 text-sm text-foreground transition-colors hover:text-violet"
                      >
                        <span>
                          <span className="num mr-2 text-[11px] text-muted-foreground">
                            {String(p.number).padStart(2, "0")}
                          </span>
                          {p.title}
                        </span>
                        <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHead
          eyebrow="Programmes"
          title="Nine research programmes."
          lede="Open a programme for its mandate, research questions, priority themes, current projects, publications and collaboration route."
          href="/publications"
          linkLabel="See all publications"
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMMES.map((p) => (
            <Link
              key={p.slug}
              to={`/research/${p.slug}`}
              className="thin-frame group flex flex-col rounded-xl bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-violet/40"
            >
              <div className="flex items-center justify-between">
                <span className="num text-[10px] tracking-[0.16em] text-violet uppercase">
                  Programme {String(p.number).padStart(2, "0")}
                </span>
                {p.flagship && (
                  <span className="rounded-full bg-violet/10 px-2 py-0.5 text-[9px] font-semibold tracking-wide text-violet uppercase">
                    Flagship
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-[15px] leading-snug font-semibold tracking-tight">
                {p.title}
              </h3>
              <p className="mt-2 flex-1 text-[13px] leading-relaxed text-muted-foreground">
                {p.summary}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet">
                Open programme
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="Approach"
            title={INSTITUTION.approach}
            lede="Five functions that run across every programme. Research is where the cycle starts, not where it ends."
          />
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {APPROACH.map((step) => (
              <li key={step.step} className="border-t border-border pt-4">
                <p className="num text-xs text-violet">{step.step}</p>
                <p className="mt-2 text-sm font-semibold tracking-tight">{step.title}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHead
          eyebrow="Latest research"
          title="Newest approved publications."
          lede="Only approved records appear here. Drafts remain private to the editorial team."
          href="/publications"
          linkLabel="Open the library"
        />
        {latest === undefined ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading records…</p>
        ) : latest.length === 0 ? (
          <div className="mt-6">
            <EmptyList
              title="No publications are approved yet."
              body="The publication library opens with the Lab's first approved research. Until then, programme pages carry the research design: mandates, questions and planned outputs."
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {latest.map((p) => (
              <PublicationCard key={p._id} publication={p} />
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Layers,
              title: "Active projects",
              body: projects?.length
                ? `${projects.length} active research instrument${projects.length === 1 ? "" : "s"} in the project directory.`
                : "Project instruments are published in the projects directory once approved.",
              href: "/projects",
              cta: "Open projects",
            },
            {
              icon: Radar,
              title: "Policy Observatory",
              body: "Trackers and monitors for policy, legislation, public finance, county governance and continental developments.",
              href: "/observatory",
              cta: "Open the Observatory",
            },
            {
              icon: Globe2,
              title: "Africa AI Policy Atlas",
              body: "The Lab's flagship intelligence product on African AI strategy, legislation and institutions.",
              href: "/africa-ai-policy-atlas",
              cta: "About the Atlas",
            },
          ].map((card) => (
            <div key={card.title} className="thin-frame rounded-xl bg-card p-5">
              <card.icon className="size-5 text-violet" />
              <p className="mt-3 text-[15px] font-semibold tracking-tight">{card.title}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                {card.body}
              </p>
              <Link
                to={card.href}
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet"
              >
                {card.cta}
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Callout title="Research independence">
            The Lab publishes its methodology, funding disclosure and correction process. Editorial
            decisions rest with the research leadership, not with funders or partners. Read the{" "}
            <Link to="/policies/research-independence" className="underline">
              research independence statement
            </Link>{" "}
            and the{" "}
            <Link to="/policies/research-ethics" className="underline">
              research ethics policy
            </Link>
            .
          </Callout>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <Button asChild className="bg-violet text-paper hover:bg-violet-soft">
            <Link to="/publications">
              <Compass className="size-4" />
              Browse publications
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/partnerships">Propose a research collaboration</Link>
          </Button>
        </div>
      </section>
    </PageShell>
  );
}
