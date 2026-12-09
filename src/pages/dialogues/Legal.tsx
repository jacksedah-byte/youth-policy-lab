import { Link, useParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { KpdIntro, KpdSection, KpdShell, kpdButtonGhost } from "@/components/dialogues/KpdShell";
import { EVENT } from "@/lib/dialogues/content";

interface Doc {
  eyebrow: string;
  title: string;
  lede: string;
  sections: { heading: string; body: string[] }[];
}

const DOCS: Record<string, Doc> = {
  privacy: {
    eyebrow: "Privacy notice",
    title: "How the dialogue handles your information.",
    lede: "This notice explains what the Kenya Policy & Governance Lab collects for Kenya Policy Dialogues, why it is collected and how it is protected.",
    sections: [
      {
        heading: "Who is responsible",
        body: [
          `The Kenya Policy & Governance Lab is the data controller for information collected through the Kenya Policy Dialogues website. Contact the secretariat with any question about this notice.`,
        ],
      },
      {
        heading: "What is collected",
        body: [
          "Registration: name, professional email, telephone, organisation, role, country, optional county, participant category, optional policy interests, optional accessibility or dietary requirements, referral source and consent records.",
          "Partnership enquiries: organisation, contact person, business contact details, areas of collaboration and an optional supporting document.",
          "Media accreditation: name, outlet, position, professional contact details, media category and optional credential reference.",
          "Newsletter: name, email, optional organisation and consent. Event enquiries: name, contact details and message.",
          "Technical records: basic operational logs needed to keep the service secure and working.",
        ],
      },
      {
        heading: "Why it is collected",
        body: [
          "To administer registrations, confirmations, waitlists and attendance; to respond to enquiries; to review accreditation and partnership proposals; to send updates where consent has been given; and to meet legal and accounting obligations.",
          "Sensitive details such as accessibility or dietary requirements are optional. They are used only to support participation.",
        ],
      },
      {
        heading: "Lawful basis and consent",
        body: [
          "Registration data is processed to administer the event you asked to attend. Newsletter and institutional updates rely on separate, explicit consent that can be withdrawn at any time.",
          "Consent choices are recorded separately so that declining updates does not affect your registration.",
        ],
      },
      {
        heading: "Sharing and publication",
        body: [
          "Participant data is not published, sold or shared with third parties for marketing. Service providers that support email delivery, file storage and hosting process data only on the Lab's instructions.",
          "Partner names and logos are published only after written approval. Speaker profiles are published only after confirmation and consent.",
        ],
      },
      {
        heading: "Retention and your rights",
        body: [
          "Registration and enquiry records are kept only as long as needed for event administration, reporting and legal obligations, then deleted or anonymised.",
          "You may ask to see, correct or delete the information held about you, or withdraw consent for updates. Write to the secretariat and include your registration reference where relevant.",
        ],
      },
      {
        heading: "Security",
        body: [
          "Data is stored in an access-controlled database. Administrative access is limited by role and recorded in an audit log. Forms are validated on the server. Uploaded documents are held in controlled storage.",
        ],
      },
    ],
  },
  terms: {
    eyebrow: "Terms and conditions",
    title: "Terms for using this website and registering.",
    lede: "These terms apply to the Kenya Policy Dialogues website, registration process and participation enquiries.",
    sections: [
      {
        heading: "Event status",
        body: [
          "Kenya Policy Dialogues is a proposed inaugural convening. Dates, venue details, programme content and contributors remain subject to confirmation and appear on the public site only when approved.",
          "Nothing on this website constitutes a government commitment, an institutional endorsement or a guarantee of admission.",
        ],
      },
      {
        heading: "Registration",
        body: [
          "A submitted registration is an expression of interest, not a confirmed place. The secretariat may confirm, waitlist, decline or cancel a registration.",
          "You are responsible for the accuracy of the information you submit and for keeping your registration reference confidential.",
        ],
      },
      {
        heading: "Content and intellectual property",
        body: [
          "Text, design and published materials are owned by the Kenya Policy & Governance Lab or used with permission. You may quote published material with attribution, but may not reproduce it commercially without written permission.",
          "Partner and institutional marks remain the property of their owners. No licence is granted by their appearance on this site.",
        ],
      },
      {
        heading: "Acceptable use",
        body: [
          "Do not submit false information, attempt to access administrative areas without authorisation, upload malicious files, or use the site to harass any person.",
          "The Lab may restrict access where these terms are breached.",
        ],
      },
      {
        heading: "Limitation",
        body: [
          "The website is provided as-is. Programme information may change. The Lab is not liable for travel or other costs incurred before an event is formally confirmed.",
        ],
      },
    ],
  },
  accessibility: {
    eyebrow: "Accessibility",
    title: "Accessibility statement.",
    lede: "The dialogue aims to meet WCAG 2.2 AA principles across the website and the convening itself.",
    sections: [
      {
        heading: "Website accessibility",
        body: [
          "Pages use semantic headings, keyboard-operable controls and visible focus states. Colour contrast targets AA. Forms have associated labels and error messages. Motion respects the user's reduced-motion preference.",
          "Content is designed to work on desktop, tablet and mobile, including narrow screens and large text settings.",
        ],
      },
      {
        heading: "Event accessibility",
        body: [
          "The registration form records access requirements so the secretariat can plan the venue and materials. Sharing a requirement is optional.",
          "Venue access details — step-free routes, accessible toilets, hearing loops and seating — will be published with the confirmed venue.",
        ],
      },
      {
        heading: "Documents",
        body: [
          "Published documents aim to be accessible. Where a document is not yet accessible, the secretariat will provide an alternative format on request.",
        ],
      },
      {
        heading: "Feedback",
        body: [
          "If any part of this website or the convening creates a barrier, contact the secretariat. Barriers reported before the event will be addressed where reasonably possible.",
        ],
      },
    ],
  },
  conduct: {
    eyebrow: "Code of conduct",
    title: "How participants are expected to behave.",
    lede: "The dialogue depends on candid, respectful disagreement. This code applies to everyone in the room and online.",
    sections: [
      {
        heading: "Expected conduct",
        body: [
          "Engage with arguments and evidence, not with persons. Declare relevant interests and affiliations. Respect time allocations, chair rulings and the confidentiality of closed roundtables.",
          "Do not record, photograph or publish another participant's remarks without consent. Do not publish participant contact details.",
        ],
      },
      {
        heading: "Unacceptable conduct",
        body: [
          "Harassment, intimidation, discrimination, personal attacks, deliberate misrepresentation and disruption of sessions are not permitted.",
          "Anyone asked to stop unacceptable behaviour must comply immediately.",
        ],
      },
      {
        heading: "Reporting and response",
        body: [
          "Report concerns to the secretariat or any member of the organising team. Reports are handled discreetly.",
          "The secretariat may warn, remove or exclude a participant, and may withdraw an invitation. Serious matters may be referred to the relevant institution.",
        ],
      },
      {
        heading: "Independence",
        body: [
          "Participants do not speak for the Lab. Statements made in sessions are attributed to the individual, not to the convenor or to any institution they represent.",
        ],
      },
    ],
  },
};

export default function DialoguesLegal() {
  const { doc = "privacy" } = useParams();
  const content = DOCS[doc];

  if (!content) {
    return (
      <KpdShell>
        <KpdIntro eyebrow="Legal" title="Document not found." lede="The page you requested does not exist." />
        <KpdSection tone="paper">
          <Link to="/dialogues" className={kpdButtonGhost}>
            <ArrowLeft className="size-4" /> Back to the dialogue
          </Link>
        </KpdSection>
      </KpdShell>
    );
  }

  return (
    <KpdShell>
      <KpdIntro eyebrow={content.eyebrow} title={content.title} lede={content.lede} />
      <KpdSection tone="paper">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <nav aria-label="On this page" className="space-y-1.5">
            <p className="kpd-eyebrow text-[#172C42]/40">On this page</p>
            {content.sections.map((s, i) => (
              <a key={s.heading} href={`#s-${i}`} className="block text-[12.5px] text-[#172C42]/60 hover:text-[#1A8F52]">
                {s.heading}
              </a>
            ))}
            <div className="mt-5 border-t border-[#172C42]/10 pt-4">
              <p className="kpd-eyebrow text-[#172C42]/40">Related</p>
              {[
                ["privacy", "Privacy notice"],
                ["terms", "Terms and conditions"],
                ["accessibility", "Accessibility"],
                ["conduct", "Code of conduct"],
              ].map(([slug, label]) => (
                <Link key={slug} to={`/dialogues/legal/${slug}`} className="mt-1.5 block text-[12.5px] text-[#172C42]/60 hover:text-[#1A8F52]">
                  {label}
                </Link>
              ))}
            </div>
          </nav>

          <div className="max-w-3xl space-y-8">
            {content.sections.map((s, i) => (
              <section key={s.heading} id={`s-${i}`} className="scroll-mt-24">
                <h2 className="kpd-display text-[17px] font-semibold text-[#172C42]">{s.heading}</h2>
                <div className="mt-2 space-y-2.5">
                  {s.body.map((p, j) => (
                    <p key={j} className="text-[13.5px] leading-relaxed text-[#172C42]/72">
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            ))}
            <p className="border-t border-[#172C42]/10 pt-4 text-[11.5px] text-[#172C42]/45">
              {EVENT.organiser} · Kenya Policy Dialogues {EVENT.edition}. This document is reviewed before each edition.
            </p>
          </div>
        </div>
      </KpdSection>
    </KpdShell>
  );
}
