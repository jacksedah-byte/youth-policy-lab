import { Link } from "react-router";
import { ArrowUpRight, Globe2, Layers, ShieldCheck } from "lucide-react";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { Callout, DevelopmentNotice, SectionHead } from "@/components/institutional/Kit";
import { PROGRAMMES } from "@/lib/institution";

const ATLAS_URL = "https://aipolicyatlas.jacksedah.online/";

const CLASSIFICATION = [
  ["Enacted legislation", "A law has been passed and is in force. The record cites the instrument."],
  ["Draft legislation", "A bill or draft law exists and is before a legislature. It is not law."],
  ["Adopted strategy", "A national strategy or policy has been formally adopted by the responsible authority."],
  ["Announced intent", "A government has publicly stated an intention. No instrument or strategy is verified."],
  ["Proposal", "A proposal exists from a non-governmental or political actor. It carries no state authority."],
];

export default function AfricaAiPolicyAtlas() {
  const programme = PROGRAMMES.find((p) => p.slug === "technology-ai");

  return (
    <PageShell>
      <PageIntro
        eyebrow="Flagship intelligence product"
        title="Africa AI Policy Atlas."
        lede="A structured, sourced record of how African states govern artificial intelligence — strategies, legislation, institutions and data protection — with each record's status stated precisely."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHead
              eyebrow="Purpose"
              title="Separating what is law from what is announced."
              lede="Most continental AI coverage merges drafts, announcements and statutes into a single category. The Atlas keeps them apart, so a reader can see what a government has actually done."
            />
            <div className="mt-6 space-y-3">
              {CLASSIFICATION.map(([title, body]) => (
                <div key={title} className="rounded-lg border border-border/70 bg-card p-4">
                  <p className="text-sm font-semibold tracking-tight">{title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Callout title="No classification without a source">
                The Atlas does not assign a regulatory position to a country without a cited
                instrument, gazette, official strategy or parliamentary record. Where no verified
                record exists, the country is shown as a gap — not as "no policy".
              </Callout>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="grain rounded-xl bg-forest-deep p-6 text-paper">
              <p className="eyebrow text-sand">Open the Atlas</p>
              <h2 className="mt-2 font-serif-display text-2xl leading-tight">
                The Atlas is a separate platform.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-paper/70">
                Country profiles, strategies, legislation, institutions and comparative analysis
                are maintained there. This page introduces the product and links to it.
              </p>
              <Button asChild className="mt-4 w-full bg-sand text-forest-deep hover:bg-sand/90">
                <a href={ATLAS_URL} target="_blank" rel="noreferrer">
                  Go to the Africa AI Policy Atlas
                  <ArrowUpRight className="size-4" />
                </a>
              </Button>
              <p className="mt-3 text-[11px] text-paper/50">
                Links open the dedicated Atlas site in a new tab.
              </p>
            </div>

            <div className="thin-frame rounded-xl bg-card p-5">
              <p className="eyebrow text-violet-soft">Institutional home</p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                The Atlas is the flagship product of Programme 07, Technology, Artificial
                Intelligence and Digital Governance.
              </p>
              <Button asChild variant="outline" className="mt-3 w-full">
                <Link to="/research/technology-ai">Open the programme</Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="What the Atlas covers"
            title="Four layers of evidence per country."
            lede="Every field carries a source link and a last-verified date."
          />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Layers,
                title: "Strategy and policy",
                body: "National AI strategies, policies and roadmaps, with adoption status.",
              },
              {
                icon: ShieldCheck,
                title: "Legislation and regulation",
                body: "Acts, bills, data protection laws and sectoral AI rules.",
              },
              {
                icon: Globe2,
                title: "Institutions",
                body: "Ministries, agencies, taskforces and coordinating bodies with their mandates.",
              },
              {
                icon: ArrowUpRight,
                title: "Programmes and initiatives",
                body: "Government AI initiatives, funds, pilots and public statements.",
              },
            ].map((card) => (
              <div key={card.title} className="rounded-lg border border-border/70 bg-paper p-5">
                <card.icon className="size-5 text-violet" />
                <p className="mt-2 text-sm font-semibold tracking-tight">{card.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{card.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHead
          eyebrow="Status"
          title="How this product is reported on the Lab's platform."
          lede="The Lab does not duplicate the Atlas database here. It introduces the product, links relevant publications and shows verified records only."
        />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <DevelopmentNotice title="The Atlas is live and developed separately.">
            This page is the institutional entry point. It does not restate Atlas data, and it does
            not claim country coverage that the Atlas has not verified. Where the Lab publishes on
            AI governance, the publication appears in the research library and is linked here.
          </DevelopmentNotice>
          <div className="thin-frame rounded-xl bg-card p-6">
            <p className="eyebrow text-violet-soft">Research outputs</p>
            {programme ? (
              <>
                <ul className="mt-3 space-y-1.5">
                  {programme.outputs.map((output) => (
                    <li key={output} className="text-sm text-foreground/85">
                      {output}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/publications">Publications</Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/partnerships">Partner with the Atlas</Link>
                  </Button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
