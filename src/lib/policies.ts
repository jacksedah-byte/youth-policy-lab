/**
 * Public institutional policies. These are the Lab's own statements of how it
 * works — not legal advice and not a substitute for counsel. Each page states
 * a commitment the institution can be held to.
 */

export interface PolicySection {
  heading: string;
  paragraphs: string[];
}

export interface PolicyPage {
  slug: string;
  title: string;
  summary: string;
  updated: string;
  sections: PolicySection[];
}

export const POLICIES: PolicyPage[] = [
  {
    slug: "privacy",
    title: "Privacy Notice",
    summary:
      "How the Lab collects, uses, stores and protects personal data, and the rights available to the people whose data it holds.",
    updated: "December 2026",
    sections: [
      {
        heading: "Who we are",
        paragraphs: [
          "The Kenya Policy & Governance Lab is an independent policy research and governance initiative. This notice covers data collected through this website, including enquiry forms, event registrations, fellowship applications and newsletter subscriptions.",
          "The Lab is designed with Kenya's Data Protection Act in mind. Where the Lab processes personal data, it does so for a stated purpose, keeps only what is necessary, and discloses what it holds to the person concerned on request.",
        ],
      },
      {
        heading: "What we collect",
        paragraphs: [
          "Contact and partnership enquiries: name, email address, organisation, category, subject and message.",
          "Event registrations: name, email address, organisation, position, and any accessibility requirements you choose to provide.",
          "Applications: name, email address, telephone number, organisation, cover note, links you submit and any CV you attach.",
          "Newsletter subscriptions: email address, optional name and the page the subscription came from.",
          "Technical data: the hosting provider records standard request logs. The Lab does not build advertising profiles and does not sell data.",
        ],
      },
      {
        heading: "Why we process it",
        paragraphs: [
          "To respond to enquiries, administer events and applications, send research updates you asked for, keep administrative records, and meet legal obligations.",
          "Consent is requested at the point of submission. You can withdraw consent at any time by writing to the contact address published on the contact page.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "Enquiries are retained for up to 24 months after the last correspondence. Applications are retained for 24 months after the appointment decision. Event registration records are retained for 12 months after the event. Newsletter records are kept until you unsubscribe.",
          "Records required for institutional audit or legal compliance are retained for the period the law requires, and access is restricted.",
        ],
      },
      {
        heading: "Who can see it",
        paragraphs: [
          "Access is limited to the staff role responsible for the relevant function, under role-based permissions enforced on the server. Application files and enquiry records are never published and never used for marketing.",
          "Service providers that process data on the Lab's behalf are bound to use it only for the service they provide.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "You may ask for a copy of the personal data the Lab holds about you, ask for correction of inaccurate data, ask for deletion where there is no legal obligation to retain it, and object to processing based on consent.",
          "Requests go through the contact form under the general enquiry category. The Lab responds within a reasonable period and records each request.",
        ],
      },
    ],
  },
  {
    slug: "terms",
    title: "Terms and Conditions",
    summary:
      "The terms that apply to use of this website, its publications, datasets and data visualisations.",
    updated: "December 2026",
    sections: [
      {
        heading: "Use of the site",
        paragraphs: [
          "This website is provided for information and research use. You may read, cite and share published material with attribution. You may not present the Lab's work as your own, misrepresent its findings, or imply institutional endorsement you do not have.",
          "Automated collection of content at a rate that degrades the service is not permitted. Structured datasets may be downloaded from their published locations.",
        ],
      },
      {
        heading: "Accuracy and limits",
        paragraphs: [
          "The Lab publishes records with sources and dates, and labels gaps and development states. Records describe the position at their last verification date. They are not a substitute for legal or professional advice.",
          "Where a record is incomplete, the page says so. No estimate is presented as a verified fact.",
        ],
      },
      {
        heading: "Intellectual property",
        paragraphs: [
          "Text, design and original analysis are the property of the Lab or the named author. Third-party documents remain the property of their publishers and are referenced, not republished, unless a licence permits it.",
          "Citation formats are provided on each publication record to make attribution straightforward.",
        ],
      },
      {
        heading: "Liability",
        paragraphs: [
          "The Lab takes reasonable care in preparing its material but gives no warranty of completeness or fitness for a particular purpose. Decisions taken on the basis of published material remain the responsibility of the decision-maker.",
        ],
      },
      {
        heading: "Changes",
        paragraphs: [
          "These terms may be updated. The revision date is shown on this page. Material changes are announced in the newsletter.",
        ],
      },
    ],
  },
  {
    slug: "cookies",
    title: "Cookie Policy",
    summary: "What the site stores in your browser, and why.",
    updated: "December 2026",
    sections: [
      {
        heading: "Essential storage",
        paragraphs: [
          "The site uses browser storage required for the service to work: authentication session tokens for signed-in staff, and interface preferences such as the theme setting.",
          "These are not used to track you across other websites.",
        ],
      },
      {
        heading: "Analytics",
        paragraphs: [
          "If analytics are enabled, they are configured to measure aggregate use — pages viewed, referrers and device type — without advertising identifiers. The Lab reports analytics only from measurements it actually holds, and never publishes estimates as measurements.",
        ],
      },
      {
        heading: "Control",
        paragraphs: [
          "You can clear or block storage in your browser settings. Blocking essential storage will prevent sign-in to the administrative interface; public pages continue to work.",
        ],
      },
    ],
  },
  {
    slug: "research-ethics",
    title: "Research Ethics Policy",
    summary:
      "The standards the Lab applies to research design, fieldwork, data and publication.",
    updated: "December 2026",
    sections: [
      {
        heading: "Scope",
        paragraphs: [
          "This policy applies to all research conducted or commissioned by the Lab, including desk research, interviews, focus groups, surveys and data analysis, and to research published under the Lab's name.",
        ],
      },
      {
        heading: "Informed consent",
        paragraphs: [
          "Participants in primary research are told the purpose of the research, who is conducting it, how their information will be used, and how they can withdraw. Consent is recorded, not assumed.",
          "Where a participant could face risk from identification, the Lab offers anonymity and explains what anonymity can and cannot protect.",
        ],
      },
      {
        heading: "Do no harm",
        paragraphs: [
          "Research design considers foreseeable harm to participants, communities and researchers. Sensitive topics are reviewed before fieldwork begins, with a documented mitigation plan.",
        ],
      },
      {
        heading: "Data protection",
        paragraphs: [
          "Personal data collected for research is stored separately from published material, access-controlled, and retained only for as long as the research requires. Datasets published publicly are checked for re-identification risk.",
        ],
      },
      {
        heading: "Honest reporting",
        paragraphs: [
          "Findings report what the evidence shows, including results that do not support the Lab's prior position. Limitations are stated on the face of the publication, not buried in an annex.",
          "No finding is adjusted to suit a funder, partner or audience. Where a funder has commented on a draft, the comment and the Lab's response are recorded.",
        ],
      },
      {
        heading: "Breaches",
        paragraphs: [
          "Suspected breaches of this policy are reported to the research leadership, recorded, investigated and resolved. Where a breach affects a published record, the record is corrected and the correction dated.",
        ],
      },
    ],
  },
  {
    slug: "research-independence",
    title: "Research Independence Statement",
    summary:
      "How the Lab protects the independence of its analysis from funders, partners and government.",
    updated: "December 2026",
    sections: [
      {
        heading: "The commitment",
        paragraphs: [
          "The Lab chooses its research questions, methods and conclusions. No funder, partner, government or client holds a right of approval over findings, and no agreement gives one.",
        ],
      },
      {
        heading: "Funding disclosure",
        paragraphs: [
          "The Lab discloses the sources of its research funding, including the funder, the programme supported and the period. Funding disclosure is published on the institutional documents page as records are approved.",
          "Where a funder has a stated policy interest in a research area, that interest is disclosed alongside the work it supports.",
        ],
      },
      {
        heading: "Editorial control",
        paragraphs: [
          "Publication decisions rest with the research leadership and the editor, not with funders or partners. Review is about method and evidence, not about whether a conclusion is welcome.",
        ],
      },
      {
        heading: "Conflicts of interest",
        paragraphs: [
          "Researchers and leadership disclose financial interests, directorships, advisory roles and paid work that could bear on their research. Disclosures are recorded and, where relevant, published with the work.",
        ],
      },
      {
        heading: "What the Lab will not do",
        paragraphs: [
          "The Lab does not accept funding conditioned on a preferred finding, does not publish work under another party's editorial control, and does not allow its name to be used to imply endorsement of a policy position it has not assessed.",
        ],
      },
    ],
  },
  {
    slug: "editorial-policy",
    title: "Editorial Policy",
    summary:
      "How publications and commentary are commissioned, reviewed, approved, corrected and retracted.",
    updated: "December 2026",
    sections: [
      {
        heading: "Two kinds of writing",
        paragraphs: [
          "Research publications present question, method, evidence and findings, and are reviewed before release. Commentary argues a position quickly and is editorially reviewed and fact-checked. The site labels each clearly.",
        ],
      },
      {
        heading: "Review path",
        paragraphs: [
          "Research: draft, internal review, approval, publication. Commentary: draft, editorial review, fact-check, approval, publication. Sensitive institutional content carries an additional executive approval step.",
          "The publication record shows its status to authorised staff, and only approved records are visible to the public.",
        ],
      },
      {
        heading: "Authorship",
        paragraphs: [
          "Authorship reflects substantive contribution. Contributors who provided data, review or editorial support are acknowledged. Guest commentary is published under the author's name with their affiliation stated.",
        ],
      },
      {
        heading: "Corrections",
        paragraphs: [
          "Errors of fact are corrected promptly, with a dated note on the record describing what changed. Where a correction affects a finding, the finding is restated rather than silently edited.",
          "Where the central finding of a publication cannot be sustained, the record is retracted, the reason is published, and the record remains visible as retracted rather than disappearing.",
        ],
      },
      {
        heading: "Responsible use of AI",
        paragraphs: [
          "AI tools may support transcription, translation, coding assistance and literature search. They are not authors, they are not used to generate findings, and any substantive use is disclosed in the methodology.",
          "All AI-assisted output is checked against sources by a named researcher before publication.",
        ],
      },
    ],
  },
  {
    slug: "data-protection",
    title: "Data Protection Policy",
    summary:
      "Technical and organisational measures the Lab applies to the data it holds.",
    updated: "December 2026",
    sections: [
      {
        heading: "Access control",
        paragraphs: [
          "Administrative access is role-based and enforced on the server. Each role carries defined permissions; the public interface never substitutes for authorisation.",
          "Accounts are created for named individuals. Shared accounts are not permitted.",
        ],
      },
      {
        heading: "Storage and transfer",
        paragraphs: [
          "Data is stored in managed infrastructure with encryption in transit. Restricted files — CVs, applications, unpublished drafts — are accessible only to authorised roles.",
        ],
      },
      {
        heading: "Retention and deletion",
        paragraphs: [
          "Retention periods are stated in the privacy notice. Deletion requests are actioned within the stated period unless a legal retention obligation applies.",
        ],
      },
      {
        heading: "Incident response",
        paragraphs: [
          "Suspected data incidents are logged, contained, assessed for risk to individuals, and reported to the responsible supervisory authority where the law requires it. Affected individuals are informed where there is a risk to their rights.",
        ],
      },
    ],
  },
  {
    slug: "governance",
    title: "Governance Framework",
    summary:
      "How the Lab is led, how roles are appointed, and how decisions are taken and recorded.",
    updated: "December 2026",
    sections: [
      {
        heading: "Structure",
        paragraphs: [
          "The Lab is led by its founder and executive leadership, supported by research and policy leadership, programme directors, research fellows, an advisory council and institutional partners. Roles are published on the people page when appointments are confirmed.",
        ],
      },
      {
        heading: "Decision rights",
        paragraphs: [
          "Research direction rests with the research leadership. Publication approval rests with the research director and editor. Institutional positions, partnerships and public statements rest with the executive leadership.",
          "Financial commitments require the approval level set in the Lab's financial controls.",
        ],
      },
      {
        heading: "Advisory council",
        paragraphs: [
          "The advisory council provides counsel on strategy and research quality. Its members are published only with their agreement. The council does not hold editorial control over findings.",
        ],
      },
      {
        heading: "Accountability",
        paragraphs: [
          "The Lab publishes its methodology, funding disclosure, annual reporting and corrections. Administrative actions on the platform are logged with the responsible account and time.",
        ],
      },
    ],
  },
  {
    slug: "partnership-framework",
    title: "Partnership Framework",
    summary:
      "The terms on which the Lab enters research, funding, convening and knowledge partnerships.",
    updated: "December 2026",
    sections: [
      {
        heading: "Assessment",
        paragraphs: [
          "Partnership proposals are assessed on alignment with the research agenda, evidentiary value, independence safeguards, capacity to deliver, and reputational risk. Submitting an enquiry does not create a partnership.",
        ],
      },
      {
        heading: "Agreement",
        paragraphs: [
          "Every approved partnership is documented in writing, with named leads, outputs, timeline, data handling and disclosure terms. Approved partners are published on the partnerships page.",
        ],
      },
      {
        heading: "Independence",
        paragraphs: [
          "No partnership agreement grants editorial approval over findings. Where a partner contributes funding, the contribution is disclosed with the resulting work.",
        ],
      },
      {
        heading: "Termination",
        paragraphs: [
          "Either party may end a partnership under the terms of the agreement. The Lab retains the right to publish work completed before termination, subject to the data and confidentiality terms agreed.",
        ],
      },
    ],
  },
];

export const POLICY_BY_SLUG = new Map(POLICIES.map((p) => [p.slug, p]));

export const INSTITUTIONAL_DOCUMENTS = [
  { title: "Institutional profile", status: "In preparation", category: "Institutional" },
  { title: "Research strategy", status: "In preparation", category: "Strategy" },
  { title: "Research methodology framework", status: "Published on the methodology page", category: "Methods", href: "/methodology" },
  { title: "Annual report", status: "First report in preparation", category: "Reporting" },
  { title: "Governance framework", status: "Published", category: "Governance", href: "/policies/governance" },
  { title: "Research ethics policy", status: "Published", category: "Ethics", href: "/policies/research-ethics" },
  { title: "Editorial policy", status: "Published", category: "Editorial", href: "/policies/editorial-policy" },
  { title: "Partnership framework", status: "Published", category: "Partnerships", href: "/policies/partnership-framework" },
  { title: "Financial transparency documents", status: "In preparation", category: "Finance" },
];
