import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { ArrowRight, CircleDashed } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { PROGRAMMES, programmeTitle } from "@/lib/institution";
import {
  EmptyList,
  SectionHead,
  SelectInput,
  StatusPill,
} from "@/components/institutional/Kit";

/** Flagship instruments the Lab has scoped but not yet started. Published as
 *  proposed work — never as active research or completed findings. */
const PROPOSED = [
  { title: "State of Governance in Kenya", programme: "public-policy-institutions", scope: "Kenya" },
  { title: "Kenya Public Policy Monitor", programme: "public-policy-institutions", scope: "Kenya" },
  { title: "Kenya Democracy Monitor", programme: "democracy-constitutional-affairs", scope: "Kenya" },
  { title: "County Governance and Development Tracker", programme: "public-policy-institutions", scope: "47 counties" },
  { title: "Kenya Economic Policy Monitor", programme: "economic-policy", scope: "Kenya" },
  { title: "Kenya Foreign Policy Monitor", programme: "international-relations", scope: "Kenya" },
  { title: "East Africa Peace and Security Monitor", programme: "peace-security", scope: "East Africa" },
  { title: "Africa AI Policy Atlas", programme: "technology-ai", scope: "Africa" },
  { title: "Kenya Climate Policy Monitor", programme: "climate-environment", scope: "Kenya" },
  { title: "Africa Youth Participation Scorecard", programme: "youth-inclusion", scope: "Africa" },
  { title: "Kenya Digital Public Discourse Report", programme: "democracy-constitutional-affairs", scope: "Kenya" },
  { title: "Africa in Global Governance Report", programme: "international-relations", scope: "Africa" },
];

export default function Projects() {
  const projects = useQuery(api.content.listProjects, {});
  const [programme, setProgramme] = useState("");

  const rows = (projects ?? []).filter(
    (p) => !programme || p.programmeId === programme,
  );
  const proposed = PROPOSED.filter((p) => !programme || p.programme === programme);

  return (
    <PageShell>
      <PageIntro
        eyebrow="Projects"
        title="Research instruments with a defined scope."
        lede="Each project states its question, objectives, geographic scope, team, timeline, status and outputs. Only approved projects appear as active; scoped instruments are published as proposed."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            {projects === undefined
              ? "Loading the project directory…"
              : `${rows.length} published project${rows.length === 1 ? "" : "s"} · ${proposed.length} proposed instrument${proposed.length === 1 ? "" : "s"}`}
          </p>
          <div className="sm:w-80">
            <SelectInput
              value={programme}
              onChange={setProgramme}
              options={PROGRAMMES.map((p) => ({ value: p.slug, label: p.title }))}
              placeholder="All research programmes"
            />
          </div>
        </div>

        {projects === undefined ? null : rows.length === 0 ? (
          <div className="mt-6">
            <EmptyList
              title="No project record is published for this selection."
              body="The project directory opens with the Lab's first approved instruments. Proposed instruments are listed below with a proposed status."
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {rows.map((project) => (
              <article key={project._id} className="thin-frame flex flex-col rounded-xl bg-card p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow text-violet">{programmeTitle(project.programmeId)}</p>
                    <h2 className="mt-2 font-serif-display text-[1.45rem] leading-snug tracking-tight">
                      <Link to={`/projects/${project.slug}`} className="hover:text-violet">
                        {project.title}
                      </Link>
                    </h2>
                  </div>
                  <StatusPill status={project.status} />
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {project.overview}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3 text-[11px] text-muted-foreground">
                  <span>{project.scope}</span>
                  <Link
                    to={`/projects/${project.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-violet"
                  >
                    Project record
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="Proposed instruments"
            title="Scoped, not started."
            lede="These are instruments the Lab has designed and intends to build. They are proposals: no findings, datasets or rankings exist yet."
          />
          {proposed.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              No proposed instrument matches this programme filter.
            </p>
          ) : (
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {proposed.map((instrument) => (
                <div key={instrument.title} className="rounded-lg border border-dashed border-border bg-paper p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold tracking-tight">{instrument.title}</p>
                    <CircleDashed className="size-4 shrink-0 text-muted-foreground" />
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {programmeTitle(instrument.programme)} · {instrument.scope}
                  </p>
                  <StatusPill status="proposed" className="mt-3" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grain rounded-2xl bg-forest-deep p-8 text-paper sm:p-10">
          <p className="eyebrow text-sand">Project governance</p>
          <h2 className="mt-3 max-w-2xl font-serif-display text-2xl leading-tight sm:text-3xl">
            Every project moves through the same lifecycle.
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              ["Proposed", "Scoped and designed"],
              ["In development", "Methods and sources being built"],
              ["Active", "Publishing outputs"],
              ["Under review", "Findings in peer review"],
              ["Completed", "Outputs published"],
              ["Archived", "Superseded, kept on record"],
            ].map(([label, description]) => (
              <div key={label} className="border-t border-white/15 pt-3">
                <p className="text-sm font-semibold tracking-tight">{label}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-paper/60">{description}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-paper/55">
            Status is set by the research leadership in the administrative system, not by the
            public interface.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
