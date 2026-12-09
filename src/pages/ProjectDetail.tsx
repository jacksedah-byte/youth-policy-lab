import { Link, useParams } from "react-router";
import { useQuery } from "convex/react";
import { ArrowLeft } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell } from "@/components/SiteChrome";
import { PROGRAMME_BY_SLUG } from "@/lib/institution";
import {
  Chip,
  EmptyList,
  PublicationCard,
  StatusPill,
} from "@/components/institutional/Kit";
import NotFound from "./NotFound";

export default function ProjectDetail() {
  const { slug = "" } = useParams();
  const project = useQuery(api.content.getProject, { slug });
  const publications = useQuery(
    api.content.listPublications,
    project?.programmeId ? { programmeId: project.programmeId, limit: 3 } : { limit: 3 },
  );

  if (project === null) return <NotFound />;
  if (project === undefined) {
    return (
      <PageShell>
        <p className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-muted-foreground">
          Loading the project…
        </p>
      </PageShell>
    );
  }

  const programme = project.programmeId ? PROGRAMME_BY_SLUG.get(project.programmeId) : undefined;

  return (
    <PageShell>
      <header className="border-b border-border/70 bg-card">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet"
          >
            <ArrowLeft className="size-3.5" />
            All projects
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <p className="eyebrow text-violet">{programme?.title ?? "Research project"}</p>
            <StatusPill status={project.status} />
          </div>
          <h1 className="mt-3 max-w-3xl font-serif-display text-4xl leading-[1.1] tracking-tight">
            {project.title}
          </h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-foreground/85">
            {project.overview}
          </p>
          <div className="mt-5 flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span>Scope: {project.scope}</span>
            {project.timeline && <span>Timeline: {project.timeline}</span>}
            {project.contact && <span>Contact: {project.contact}</span>}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.5fr_1fr] lg:px-8">
        <div className="space-y-9">
          {project.question && (
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Research question</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-foreground/85">
                {project.question}
              </p>
            </section>
          )}
          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">Objectives</h2>
            <ul className="mt-3 space-y-2">
              {project.objectives.map((o) => (
                <li key={o} className="flex gap-2 text-[15px] leading-relaxed text-foreground/85">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet/60" />
                  {o}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">Outputs</h2>
            {project.outputs.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                Outputs are listed once the instrument is active.
              </p>
            ) : (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {project.outputs.map((o) => (
                  <li key={o} className="rounded-lg border border-border/70 bg-card p-3 text-sm">
                    {o}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">Related publications</h2>
            {publications === undefined ? (
              <p className="mt-3 text-sm text-muted-foreground">Loading publications…</p>
            ) : publications.length === 0 ? (
              <div className="mt-3">
                <EmptyList
                  title="No publication is linked to this project yet."
                  body="Project outputs appear in the library when a record is approved and published."
                />
              </div>
            ) : (
              <div className="mt-3 grid gap-4 sm:grid-cols-2">
                {publications.map((p) => (
                  <PublicationCard key={p._id} publication={p} />
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="thin-frame rounded-xl bg-card p-5">
            <p className="eyebrow text-violet-soft">Project team</p>
            {project.team.length === 0 ? (
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                Team appointments are published once confirmed.
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-sm">
                {project.team.map((member) => (
                  <li key={member}>{member}</li>
                ))}
              </ul>
            )}
          </div>
          <div className="thin-frame rounded-xl bg-card p-5">
            <p className="eyebrow text-violet-soft">Partners</p>
            {project.partners.length === 0 ? (
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                No partner is published for this project.
              </p>
            ) : (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {project.partners.map((partner) => (
                  <Chip key={partner}>{partner}</Chip>
                ))}
              </div>
            )}
          </div>
          {programme && (
            <Link
              to={`/research/${programme.slug}`}
              className="block rounded-xl border border-border/70 bg-card p-5 hover:border-violet/40"
            >
              <p className="eyebrow text-violet-soft">Research programme</p>
              <p className="mt-1 text-sm font-semibold">{programme.title}</p>
              <p className="mt-1 text-[12px] text-muted-foreground">{programme.summary}</p>
            </Link>
          )}
          <Link
            to="/contact?category=Research%20enquiry"
            className="block rounded-xl border border-dashed border-border bg-card/60 p-5 text-sm font-semibold text-violet"
          >
            Enquire about this project
          </Link>
        </aside>
      </div>
    </PageShell>
  );
}
