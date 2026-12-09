import { Link } from "react-router";
import { Accessibility, ArrowRight, Handshake, MessageSquare, ShieldCheck, Users2 } from "lucide-react";
import { KpdIntro, KpdSection, KpdShell, SectionHead, kpdButtonGhost, kpdButtonGreen, kpdButtonPrimary } from "@/components/dialogues/KpdShell";
import { NewsletterPanel, Pill, useEditionView } from "@/components/dialogues/KpdBits";
import { PARTICIPANT_GROUPS } from "@/lib/dialogues/content";

export default function DialoguesParticipants() {
  const { registrationOpen, registrationLabel } = useEditionView();

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="Participant experience"
        title="What it is like to take part."
        lede="A working convening asks something of its participants: preparation, candour and respect for evidence. In return it offers structured discussion, documented outputs and access to people who do not normally share a room."
        meta={
          <div className="flex flex-wrap gap-2">
            <Pill tone="green">{registrationLabel}</Pill>
            <Pill tone="sand">Participation by registration</Pill>
          </div>
        }
      />

      <KpdSection tone="paper">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              icon: MessageSquare,
              title: "Structured discussion",
              body: "Every session has a stated question, objectives and a moderator briefed to protect the quality of argument.",
            },
            {
              icon: Users2,
              title: "Unusual company",
              body: "Officials, researchers, diplomats, civil society, business and young professionals in the same working sessions.",
            },
            {
              icon: Handshake,
              title: "Follow-up, not just follow-on",
              body: "The record of each session is published, and follow-up conversations are convened where the questions remain open.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <div key={title} className="border border-[#172C42]/12 bg-white p-6">
              <Icon className="size-5 text-[#1A8F52]" />
              <p className="kpd-display mt-3 text-[14px] font-semibold text-[#172C42]">{title}</p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[#172C42]/62">{body}</p>
            </div>
          ))}
        </div>
      </KpdSection>

      <KpdSection tone="white">
        <SectionHead
          eyebrow="Who should attend"
          title="Eleven participant groups, one convening."
          lede="The dialogue is designed for people whose work touches public decisions — whether they make, study, fund, report or live with them."
        />
        <div className="mt-8 grid gap-px border border-[#172C42]/12 bg-[#172C42]/12 sm:grid-cols-2 lg:grid-cols-3">
          {PARTICIPANT_GROUPS.map((g, i) => (
            <div key={g.title} className="bg-[#FAF6F0] p-5">
              <span className="kpd-display text-[10px] font-semibold tracking-[0.16em] text-[#1A8F52]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="kpd-display mt-2 text-[13px] font-semibold text-[#172C42]">{g.title}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#172C42]/58">{g.body}</p>
            </div>
          ))}
        </div>
      </KpdSection>

      <KpdSection tone="sand">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">Accessibility</p>
            <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold text-[#172C42]">
              Participation should not depend on fitness or familiarity.
            </h2>
            <div className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-[#172C42]/70">
              <p className="flex gap-2.5">
                <Accessibility className="mt-0.5 size-4 shrink-0 text-[#1A8F52]" />
                The registration form records access requirements so the secretariat can plan the venue, materials and
                support. Sharing a requirement is optional.
              </p>
              <p className="flex gap-2.5">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-[#1A8F52]" />
                Venue accessibility details will be published with the confirmed venue. The secretariat will answer
                specific access questions directly.
              </p>
              <p className="flex gap-2.5">
                <Users2 className="mt-0.5 size-4 shrink-0 text-[#1A8F52]" />
                Sessions are documented in plain language so that the argument is available to people who could not
                attend.
              </p>
            </div>
            <Link to="/dialogues/legal/accessibility" className={`${kpdButtonGhost} mt-5`}>
              Accessibility statement
            </Link>
          </div>

          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">Code of conduct</p>
            <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold text-[#172C42]">
              Disagreement is welcome. Disrespect is not.
            </h2>
            <ul className="mt-4 space-y-2.5 text-[13.5px] leading-relaxed text-[#172C42]/70">
              <li>Engage with arguments and evidence, not with persons.</li>
              <li>State interests and affiliations when they are relevant to a claim.</li>
              <li>Respect the moderator's time allocations and the chair's rulings.</li>
              <li>Do not record or publish another participant's remarks without consent.</li>
              <li>Harassment, discrimination and intimidation lead to removal from the convening.</li>
            </ul>
            <Link to="/dialogues/legal/conduct" className={`${kpdButtonGhost} mt-5`}>
              Read the full code
            </Link>
          </div>
        </div>
      </KpdSection>

      <KpdSection tone="white">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHead
              eyebrow="Networking"
              title="Connections with consent."
              lede="The dialogue creates space for informal exchange between sessions. Any attendee directory is opt-in only, and no participant contact details are published."
            />
            <div className="mt-5 space-y-2 text-[13px] leading-relaxed text-[#172C42]/65">
              <p>Networking breaks and structured introductions are planned around the programme.</p>
              <p>Registration asks separately whether you wish to receive institutional updates.</p>
              <p>Participant lists are never published. The secretariat does not share contact details with third parties.</p>
            </div>
            <Link to="/dialogues/legal/privacy" className="mt-4 inline-flex text-[12.5px] font-semibold text-[#1A8F52] underline underline-offset-4">
              How your data is handled
            </Link>
          </div>
          <div className="border border-[#172C42]/12 bg-[#FAF6F0] p-6">
            <p className="kpd-eyebrow text-[#172C42]/45">{registrationOpen ? "Registration" : "Registration status"}</p>
            <p className="kpd-display mt-2 text-[15px] leading-snug font-semibold text-[#172C42]">
              {registrationOpen ? "Register interest for the inaugural edition." : "Registration is currently closed."}
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#172C42]/60">
              Registration is reviewed by the secretariat. Submitting the form does not guarantee a place; you receive a
              reference and a status you can check at any time.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link to="/dialogues/register" className={kpdButtonGreen}>
                {registrationOpen ? "Register interest" : "View registration page"} <ArrowRight className="size-4" />
              </Link>
              <Link to="/dialogues/register#lookup" className={kpdButtonGhost}>
                Check status
              </Link>
            </div>
          </div>
        </div>
      </KpdSection>

      <KpdSection tone="sand">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">Updates</p>
            <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold text-[#172C42]">Stay Part of the Conversation.</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[#172C42]/65">
              Confirmations, programme releases and published outputs, sent only when there is something to say.
            </p>
            <Link to="/dialogues/programme" className={`${kpdButtonPrimary} mt-5`}>
              View the programme
            </Link>
          </div>
          <div className="border border-[#172C42]/12 bg-[#FAF6F0] p-6">
            <NewsletterPanel tone="light" />
          </div>
        </div>
      </KpdSection>
    </KpdShell>
  );
}
