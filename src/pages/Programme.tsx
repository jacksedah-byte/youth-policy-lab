import { Link, useParams } from "react-router";
import { useQuery } from "convex/react";
import { ArrowLeft, ArrowRight, Users2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import {
  CLUSTER_BY_ID,
  PROGRAMME_BY_SLUG,
  PROGRAMMES,
  programmeTitle,
} from "@/lib/institution";
import {
  Chip,
  EmptyList,
  PublicationCard,
  SectionHead,
  StatusPill,
} from "@/components/institutional/Kit";

export default function Programme() {
  const { slug = "" } = useParams();
  const programme = PROGRAMME_BY_SLUG.get(slug);
  const publications = useQuery(api.content.listPublications, {
    programmeId: slug,
    limit: 6,
  });
  const projects = useQuery(api.content.listProjects, { programmeId: slug });

  if (!programme) {
    return (
      <PageShell>
        <PageIntro
          eyebrow="Research"
          title="That programme is not in the research architecture."
          lede="The Lab runs nine research programmes across four clusters. Open the research hub to find the programme you need."
        />
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Button asChild>
            <Link to="/research">Back to research</Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  const cluster = CLUSTER_BY_ID.get(programme.clusterId);
  const siblings = PROGRAMMES.filter(
    (p) => p.clusterId === programme.clusterId && p.slug !== programme.slug,
  );

  return (
    <PageShell>
      <PageIntro
        eyebrow={`Programme ${String(programme.number).padStart(2, "0")} · ${cluster?.title ?? "Research"}`}
        title={programme.title}
        lede={programme.summary}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 py-12 lg:grid-cols-[1.55fr_1fr]">
          <div className="space-y-10">
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Research mandate</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-foreground/85">
                {programme.mandate}
              </p>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Research questions</h2>
              <ul className="mt-3 space-y-2.5">
                {programme.questions.map((q, i) => (
                  <li key={q} className="flex gap-3">
                    <span className="num mt-0.5 text-xs font-semibold text-violet">
                      RQ{i + 1}
                    </span>
                    <p className="text-[15px] leading-relaxed text-foreground/85">{q}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Priority themes</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {programme.themes.map((theme) => (
                  <Chip key={theme}>{theme}</Chip>
                ))}
              </div>
            </section>

            <section>
              <SectionHead
                eyebrow="Current projects"
                title="Projects in this programme"
                lede="Project records are published only after approval, with a defined scope and status."
              />
              {projects === undefined ? (
                <p className="mt-4 text-sm text-muted-foreground">Loading projects…</p>
              ) : projects.length === 0 ? (
                <div className="mt-4">
                  <EmptyList
                    title="No project record is published for this programme yet."
                    body="The programme's instruments are being scoped. Approved projects appear in the projects directory with their objectives, timeline and outputs."
                  />
                </div>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {projects.map((p) => (
                    <Link
                      key={p._id}
                      to={`/projects/${p.slug}`}
                      className="thin-frame rounded-lg bg-card p-4 hover:border-violet/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold tracking-tight">{p.title}</p>
                        <StatusPill status={p.status} />
                      </div>
                      <p className="mt-2 line-clamp-2 text-[13px] text-muted-foreground">
                        {p.overview}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section>
              <SectionHead
                eyebrow="Publications"
                title="Publications from this programme"
                href="/publications"
                linkLabel="Full library"
              />
              {publications === undefined ? (
                <p className="mt-4 text-sm text-muted-foreground">Loading publications…</p>
              ) : publications.length === 0 ? (
                <div className="mt-4">
                  <EmptyList
                    title="No publication is approved for this programme yet."
                    body="Programme outputs are listed in the research design below. Approved publications appear in the library with their authors and dates."
                  />
                </div>
              ) : (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {publications.map((p) => (
                    <PublicationCard key={p._id} publication={p} />
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Planned outputs</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Outputs the programme is designed to produce. A planned output is a research
                commitment, not a completed publication.
              </p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {programme.outputs.map((output) => (
                  <li
                    key={output}
                    className="rounded-lg border border-dashed border-border bg-card/70 px-4 py-3 text-sm"
                  >
                    {output}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="space-y-4">
            <div className="thin-frame rounded-xl bg-card p-5">
              <p className="eyebrow text-violet-soft">Programme lead and team</p>
              <p className="mt-2 flex items-start gap-2 text-sm leading-relaxed text-muted-foreground">
                <Users2 className="mt-0.5 size-4 shrink-0 text-violet" />
                Appointments are published on the people page only when confirmed. No interim or
                assumed appointments are listed.
              </p>
              <Button asChild variant="outline" className="mt-3 w-full">
                <Link to="/people">People directory</Link>
              </Button>
            </div>

            <div className="grain rounded-xl bg-forest-deep p-5 text-paper">
              <p className="eyebrow text-sand">Collaborate</p>
              <p className="mt-2 text-sm leading-relaxed text-paper/70">
                The Lab works with universities, research institutions, public bodies and
                independent researchers on co-produced evidence.
              </p>
              <Button
                asChild
                className="mt-3 w-full bg-sand text-forest-deep hover:bg-sand/90"
              >
                <Link to="/partnerships">Propose collaboration</Link>
              </Button>
              <Link
                to="/contact?category=Research%20enquiry"
                className="mt-3 inline-block text-xs text-paper/70 underline"
              >
                Or send a research enquiry
              </Link>
            </div>

            {siblings.length > 0 && (
              <div className="thin-frame rounded-xl bg-card p-5">
                <p className="eyebrow text-violet-soft">Also in this cluster</p>
                <ul className="mt-3 space-y-2">
                  {siblings.map((s) => (
                    <li key={s.slug}>
                      <Link
                        to={`/research/${s.slug}`}
                        className="flex items-center justify-between gap-2 text-sm hover:text-violet"
                      >
                        <span>{programmeTitle(s.slug)}</span>
                        <ArrowRight className="size-3.5 text-muted-foreground" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Link
              to="/research"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet"
            >
              <ArrowLeft className="size-3.5" />
              All research programmes
            </Link>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
