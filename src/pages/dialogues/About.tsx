import { Link } from "react-router";
import { ArrowRight, Building2, Eye, Target } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { KpdIntro, KpdSection, KpdShell, SectionHead, kpdButtonGhost, kpdButtonPrimary } from "@/components/dialogues/KpdShell";
import { EmptyState, Pill } from "@/components/dialogues/KpdBits";
import { EVENT, PRINCIPLES } from "@/lib/dialogues/content";
import { fadeUp } from "@/lib/motion";
import { motion } from "framer-motion";

export default function DialoguesAbout() {
  const editions = useQuery(api.dialogues.editions, {}) ?? [];

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="About the dialogue"
        title="An independent platform for the conversations that shape Kenya."
        lede="Kenya Policy Dialogues convenes policymakers, researchers, institutions and citizens around the policy questions that determine the country's direction — with evidence, discipline and a documented record."
        meta={
          <div className="flex flex-wrap gap-2">
            <Pill tone="green">Edition {EVENT.edition}</Pill>
            <Pill tone="sand">{EVENT.editionLabel}</Pill>
            <Pill>Convened by {EVENT.organiser}</Pill>
          </div>
        }
      />

      {/* Purpose */}
      <KpdSection tone="paper">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <motion.div {...fadeUp}>
            <p className="kpd-eyebrow text-[#1A8F52]">Our purpose</p>
            <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold tracking-tight text-[#172C42] sm:text-[2rem]">
              Better argument, better decisions.
            </h2>
          </motion.div>
          <motion.div {...fadeUp} className="space-y-4 text-[14.5px] leading-relaxed text-[#172C42]/75">
            <p>
              Kenya's policy debates are frequent but fragmented. Technical analysis circulates among specialists;
              political argument dominates public attention; institutional experience is rarely written down in a form
              that others can use.
            </p>
            <p>
              Kenya Policy Dialogues exists to close that gap. It creates a structured, independent space where evidence
              is presented, institutional performance is examined openly and disagreement is handled as a resource
              rather than a risk.
            </p>
            <p>
              The platform does not campaign for a position. It sets a standard: every claim should be traceable, every
              session should produce a record, and every edition should leave behind knowledge that outlasts the room.
            </p>
          </motion.div>
        </div>
      </KpdSection>

      {/* Vision / mission */}
      <KpdSection tone="white">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: Eye,
              label: "Vision",
              body: "To become a credible platform for informed national conversations that contribute to effective policy, accountable institutions and sustainable development.",
            },
            {
              icon: Target,
              label: "Mission",
              body: "To convene diverse stakeholders, connect research with public policy and facilitate constructive dialogue on the issues shaping Kenya and its place in Africa and the world.",
            },
            {
              icon: Building2,
              label: "Mandate",
              body: "To convene independently, publish the record of each dialogue and maintain a knowledge base that institutions, researchers and citizens can use.",
            },
          ].map(({ icon: Icon, label, body }) => (
            <div key={label} className="border border-[#172C42]/12 bg-[#FAF6F0] p-6">
              <Icon className="size-5 text-[#1A8F52]" />
              <p className="kpd-eyebrow mt-4 text-[#172C42]/45">{label}</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#172C42]/72">{body}</p>
            </div>
          ))}
        </div>
      </KpdSection>

      {/* Principles */}
      <KpdSection tone="sand">
        <SectionHead
          eyebrow="Our principles"
          title="The rules that make disagreement useful."
          lede="These principles govern the programme, the invitation policy and the published record."
        />
        <div className="mt-8 grid gap-px border border-[#172C42]/12 bg-[#172C42]/12 sm:grid-cols-2 lg:grid-cols-3">
          {PRINCIPLES.map((p, i) => (
            <div key={p.title} className="bg-[#FAF6F0] p-5">
              <span className="kpd-display text-[10px] font-semibold tracking-[0.16em] text-[#1A8F52]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="kpd-display mt-2 text-[13.5px] font-semibold text-[#172C42]">{p.title}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#172C42]/60">{p.body}</p>
            </div>
          ))}
        </div>
      </KpdSection>

      {/* Why */}
      <KpdSection tone="paper">
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <SectionHead eyebrow="Why Kenya Policy Dialogues" title="What it adds to existing conversations." />
            <div className="mt-6 space-y-4 text-[14px] leading-relaxed text-[#172C42]/72">
              <p>
                Kenya has no shortage of conferences. It has fewer spaces where the same room holds a ministry
                permanent secretary, a county official, a researcher with new evidence and a civil society organiser
                with delivery experience — and where the conversation is structured to produce something written down.
              </p>
              <p>
                The dialogue complements existing policy processes rather than competing with them. It does not make
                decisions, negotiate positions or endorse institutions. It clarifies questions, tests arguments and
                publishes what can be agreed and what cannot.
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {[
              ["Structured, not ceremonial", "Six tracks with guiding questions, objectives and documented outputs."],
              ["Evidence first", "Background papers and session evidence notes frame each discussion."],
              ["Cross-sectoral by design", "Government, research, development, private sector, civil society and youth in one room."],
              ["Recurring, not episodic", "An edition architecture that carries the platform into future years."],
              ["Independent", "Editorial control sits with the convenor; partners do not shape findings."],
            ].map(([title, body]) => (
              <div key={title} className="border-l-2 border-[#1A8F52] bg-white px-4 py-3">
                <p className="kpd-display text-[13px] font-semibold text-[#172C42]">{title}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#172C42]/60">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </KpdSection>

      {/* Organising institution */}
      <KpdSection tone="navy">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="kpd-eyebrow text-[#33CC7A]">The organising institution</p>
            <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold tracking-tight text-[#FAF6F0] sm:text-[2rem]">
              Kenya Policy &amp; Governance Lab
            </h2>
            <p className="mt-5 text-[14px] leading-relaxed text-[#FAF6F0]/70">
              KPGL is a policy research and convening institution working on governance, institutional performance and
              development policy. The Lab publishes research, maintains policy records and convenes structured
              discussions between researchers, institutions and practitioners.
            </p>
            <p className="mt-3 text-[14px] leading-relaxed text-[#FAF6F0]/70">
              Kenya Policy Dialogues is the Lab's flagship convening platform. The Lab appoints the secretariat, sets
              the editorial standard and publishes the outcomes of each edition.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/about" className="kpd-display inline-flex items-center gap-2 bg-[#33CC7A] px-5 py-3 text-[12.5px] font-semibold text-[#0d2b1c] transition-colors hover:bg-white">
                Visit the Lab <ArrowRight className="size-4" />
              </Link>
              <Link to="/dialogues/contact" className="kpd-display inline-flex items-center gap-2 border border-white/25 px-5 py-3 text-[12.5px] font-semibold text-[#FAF6F0] transition-colors hover:border-[#33CC7A]">
                Contact the secretariat
              </Link>
            </div>
          </div>
          <div className="border border-white/12 bg-white/[0.04] p-6">
            <p className="kpd-eyebrow text-[#FAF6F0]/45">Institutional separation</p>
            <p className="mt-3 text-[13px] leading-relaxed text-[#FAF6F0]/65">
              The event brand has its own identity and navigation. It remains clearly connected to the Lab as convenor,
              without becoming subordinate to the institutional website.
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
              <div>
                <dt className="kpd-eyebrow text-[#FAF6F0]/40">Edition</dt>
                <dd className="kpd-display mt-1 text-[14px] font-semibold text-[#FAF6F0]">{EVENT.edition}</dd>
              </div>
              <div>
                <dt className="kpd-eyebrow text-[#FAF6F0]/40">Location</dt>
                <dd className="kpd-display mt-1 text-[14px] font-semibold text-[#FAF6F0]">
                  {EVENT.city}, {EVENT.country}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </KpdSection>

      {/* Event history */}
      <KpdSection tone="white">
        <SectionHead
          eyebrow="Event history"
          title="An archive built for future editions."
          lede="Each edition keeps its own theme, programme, contributors, partners and published outputs. Nothing is carried forward as fact until it is recorded."
        />
        <div className="mt-8">
          {editions.length > 0 ? (
            <div className="divide-y divide-[#172C42]/10 border-y border-[#172C42]/10">
              {editions.map((e: { _id: string; title: string; theme: string; status: string; dateLabel?: string }) => (
                <div key={e._id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="kpd-display text-[14px] font-semibold text-[#172C42]">{e.title}</p>
                    <p className="mt-0.5 text-[12.5px] text-[#172C42]/55">{e.theme}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Pill tone={e.status === "completed" ? "green" : "sand"}>{e.status}</Pill>
                    <span className="text-[11.5px] text-[#172C42]/45">{e.dateLabel ?? "Date to be confirmed"}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No completed edition record yet."
              body="The inaugural edition has not taken place. This archive will hold the theme, programme, outcomes and publications of each edition once recorded."
            />
          )}
        </div>
        <p className="mt-6 max-w-2xl text-[12px] leading-relaxed text-[#172C42]/50">
          The platform is built for recurrence: a new edition can start from the structure of an earlier one without
          copying participant records or confidential information.
        </p>
      </KpdSection>

      <section className="bg-[#FAF6F0]">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="kpd-display max-w-xl text-lg leading-snug font-semibold text-[#172C42]">
            Read the six tracks, or register your interest in the inaugural edition.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/dialogues/themes" className={kpdButtonGhost}>
              Thematic tracks
            </Link>
            <Link to="/dialogues/register" className={kpdButtonPrimary}>
              Register interest <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </KpdShell>
  );
}
