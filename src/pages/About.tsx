import { Link } from "react-router";
import { ArrowRight, Compass, Globe2, Layers, ShieldCheck, Target } from "lucide-react";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import {
  APPROACH,
  CLUSTERS,
  GEOGRAPHIES,
  INSTITUTION,
  PROGRAMMES,
  VALUES,
} from "@/lib/institution";
import { POLICIES } from "@/lib/policies";
import { Callout, SectionHead } from "@/components/institutional/Kit";

export default function About() {
  return (
    <PageShell>
      <PageIntro
        eyebrow="About the Lab"
        title="An independent, Africa-centred policy institution."
        lede={INSTITUTION.descriptor}
        accent="sage"
      />

      <section className="border-b border-border/70 bg-card">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.35fr_1fr] lg:px-8">
          <div>
            <p className="eyebrow text-violet">Who we are</p>
            <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight">
              Understanding policy. Strengthening institutions. Shaping Africa's future.
            </h2>
            <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-foreground/85">
              <p>
                The Lab investigates the policies, institutions and governance systems shaping
                Kenya, Africa and the wider world. Its work spans public administration and
                devolution, democratic and constitutional practice, economic and fiscal policy,
                social development, diplomacy and security, technology and artificial
                intelligence, climate governance, and inclusion.
              </p>
              <p>
                The Lab is independent. It is not a campaign, an advocacy coalition or a
                consultancy. It publishes what the evidence supports, states its methods in public,
                and marks what it cannot verify rather than estimating it.
              </p>
              <p>
                Youth governance, where the Lab began, remains one programme among nine. It is held
                to the same evidentiary standard as every other part of the institution.
              </p>
            </div>
            <p className="num mt-6 text-[11px] tracking-[0.2em] text-violet uppercase">
              {INSTITUTION.slogan}
            </p>
          </div>

          <div className="space-y-4">
            <div className="thin-frame rounded-xl bg-paper p-6">
              <p className="flex items-center gap-2 eyebrow text-violet-soft">
                <Target className="size-4" />
                Mission
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                To generate independent, interdisciplinary and evidence-informed research that
                strengthens public policy, institutional effectiveness and governance across Kenya
                and Africa.
              </p>
            </div>
            <div className="thin-frame rounded-xl bg-paper p-6">
              <p className="flex items-center gap-2 eyebrow text-violet-soft">
                <Compass className="size-4" />
                Vision
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                A future in which effective institutions, informed public policy and accountable
                governance contribute to inclusive, sustainable and democratic societies.
              </p>
            </div>
            <div className="thin-frame rounded-xl bg-paper p-6">
              <p className="flex items-center gap-2 eyebrow text-violet-soft">
                <Layers className="size-4" />
                Approach
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                {INSTITUTION.approach}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHead
          eyebrow="Values"
          title="Ten commitments that govern the work."
          lede="These are operating commitments, not decoration. They are the standard against which the Lab's output can be judged."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {VALUES.map((value, i) => (
            <div key={value.title} className="border-t border-border pt-4">
              <p className="num text-[10px] text-violet">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-2 text-sm font-semibold tracking-tight">{value.title}</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                {value.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="Our approach"
            title="Five institutional functions."
            lede="Research is the beginning of the cycle, not the whole of it."
          />
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {APPROACH.map((step) => (
              <li key={step.step} className="rounded-lg border border-border/70 bg-paper p-4">
                <p className="num text-xs text-violet">{step.step}</p>
                <p className="mt-1.5 text-sm font-semibold tracking-tight">{step.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHead
          eyebrow="Geographical focus"
          title="Kenya first, then the region, the continent and the world."
          lede="The Lab does not treat Africa as a case study. African records are compared with each other before any external comparison is made."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {GEOGRAPHIES.map((geo) => (
            <div key={geo.id} className="thin-frame rounded-xl bg-card p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-serif-display text-2xl tracking-tight">{geo.title}</h3>
                <Globe2 className="size-4 text-violet" />
              </div>
              <p className="eyebrow mt-1 text-violet-soft">{geo.role}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{geo.body}</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {geo.focus.map((f) => (
                  <li
                    key={f}
                    className="rounded-full bg-muted px-2.5 py-1 text-[11px] text-muted-foreground"
                  >
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="Research architecture"
            title="Four clusters, nine programmes."
            href="/research"
            linkLabel="Open research"
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CLUSTERS.map((cluster) => (
              <div key={cluster.id} className="rounded-lg border border-border/70 bg-paper p-5">
                <p className="text-sm font-semibold tracking-tight">{cluster.title}</p>
                <ul className="mt-2 space-y-1">
                  {PROGRAMMES.filter((p) => p.clusterId === cluster.id).map((p) => (
                    <li key={p.slug}>
                      <Link
                        to={`/research/${p.slug}`}
                        className="text-[12px] leading-relaxed text-muted-foreground hover:text-violet"
                      >
                        {p.title}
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
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div>
            <SectionHead
              eyebrow="Institutional governance"
              title="How the Lab is run."
              lede="Leadership, programme direction, fellowships and advisory functions are published when appointments are confirmed. The Lab publishes no assumed appointments."
            />
            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              {[
                "Founder and executive leadership",
                "Research and policy leadership",
                "Programme directors",
                "Research fellows and associates",
                "Advisory council",
                "Institutional partners",
              ].map((role) => (
                <li key={role} className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-violet/50" />
                  {role}
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild variant="outline">
                <Link to="/people">People directory</Link>
              </Button>
              <Button asChild variant="outline">
                <Link to="/policies/governance">Governance framework</Link>
              </Button>
            </div>
          </div>

          <div>
            <SectionHead
              eyebrow="Independence and ethics"
              title="The rules the Lab holds itself to."
            />
            <div className="mt-5 grid gap-2">
              {POLICIES.map((policy) => (
                <Link
                  key={policy.slug}
                  to={`/policies/${policy.slug}`}
                  className="group flex items-start justify-between gap-3 rounded-lg border border-border/70 bg-card p-4 hover:border-violet/40"
                >
                  <div>
                    <p className="text-sm font-semibold tracking-tight">{policy.title}</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-muted-foreground">
                      {policy.summary}
                    </p>
                  </div>
                  <ArrowRight className="mt-1 size-4 shrink-0 text-muted-foreground group-hover:text-violet" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10">
          <Callout title="A note on what you will not find here">
            The Lab does not publish invented statistics, unverified partnerships, assumed
            appointments, unconfirmed speakers or rankings. Where a record is incomplete, the page
            says so.{" "}
            <Link to="/methodology" className="underline">
              Read the methodology
            </Link>{" "}
            or the{" "}
            <Link to="/policies/editorial-policy" className="underline">
              editorial policy
            </Link>
            .
          </Callout>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <ShieldCheck className="size-4 text-violet" />
          <p className="text-sm text-muted-foreground">
            The Lab is independent of government, political parties and commercial interests.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
