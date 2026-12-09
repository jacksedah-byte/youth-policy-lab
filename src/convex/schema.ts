import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
  SUPER_ADMIN: "super_admin",
  EXECUTIVE_ADMIN: "executive_admin",
  RESEARCH_DIRECTOR: "research_director",
  RESEARCHER: "researcher",
  EDITOR: "editor",
  EVENTS_ADMIN: "events_admin",
  PARTNERSHIPS_ADMIN: "partnerships_admin",
  DATA_ADMIN: "data_admin",
  FELLOWSHIP_ADMIN: "fellowship_admin",
  VIEWER: "viewer",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
  v.literal(ROLES.SUPER_ADMIN),
  v.literal(ROLES.EXECUTIVE_ADMIN),
  v.literal(ROLES.RESEARCH_DIRECTOR),
  v.literal(ROLES.RESEARCHER),
  v.literal(ROLES.EDITOR),
  v.literal(ROLES.EVENTS_ADMIN),
  v.literal(ROLES.PARTNERSHIPS_ADMIN),
  v.literal(ROLES.DATA_ADMIN),
  v.literal(ROLES.FELLOWSHIP_ADMIN),
  v.literal(ROLES.VIEWER),
);
export type Role = Infer<typeof roleValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // add other tables here

    watchlist: defineTable({
      userId: v.id("users"),
      countryId: v.string(), // lowercase ISO-2, matches src/lib/mapData.ts ids
    })
      .index("by_user", ["userId"])
      .index("by_user_country", ["userId", "countryId"]),

    notes: defineTable({
      userId: v.id("users"),
      countryId: v.string(),
      body: v.string(),
      createdAt: v.number(),
    }).index("by_user", ["userId"]),

    // Policy Radar — simulated live-monitor signal stream. Rows are shared
    // (not per-user); the page subscribes to the most recent window.
    // CMS — every editable string on the public site, keyed "section.key".
    // The client ships DEFAULTS for each key; rows here override them, so a
    // fresh site renders the in-code copy until it is edited in the studio.
    cmsContent: defineTable({
      key: v.string(), // e.g. "hero.eyebrow", "landing.sections.observatory.title"
      value: v.string(),
      updatedAt: v.number(),
    }).index("by_key", ["key"]),

    // Design tokens: accent colour + dark/light mode override ("inherit"|"dark"|"light")
    cmsTheme: defineTable({
      accent: v.optional(v.string()), // hex, e.g. "#6D28D9"
      mode: v.optional(v.string()), // "inherit" | "dark" | "light"
      updatedAt: v.number(),
    }),

    // Ordered long-form entries (research papers, participation rungs)
    cmsEntries: defineTable({
      collection: v.string(), // "papers" | "rungs"
      title: v.string(),
      kind: v.optional(v.string()), // papers: "Working paper", "Methods brief"…
      meta: v.optional(v.string()),
      body: v.optional(v.string()),
      href: v.optional(v.string()),
      order: v.number(),
    }).index("by_collection", ["collection"]),

    // CMS media library — real uploaded files (images, PDFs) held in Convex
    // file storage. `url` is cached from storage so the editor and the public
    // site can render without a second round-trip.
    cmsFiles: defineTable({
      name: v.string(),
      storageId: v.id("_storage"),
      contentType: v.string(),
      size: v.number(),
      url: v.optional(v.string()),
      uploadedAt: v.number(),
    }).index("by_uploaded", ["uploadedAt"]),

    // CMS pages — whole pages built in the studio (with tabs + sections) and
    // stored in the database, so nav and page content are data, not code.
    cmsPages: defineTable({
      slug: v.string(), // url segment, rendered at /p/:slug
      title: v.string(),
      navLabel: v.optional(v.string()), // shorter label for the header tab
      eyebrow: v.optional(v.string()),
      lede: v.optional(v.string()),
      group: v.string(), // "main" | "resources" | "hidden" — where the tab lives
      order: v.number(),
      published: v.boolean(),
      sections: v.array(
        v.object({
          id: v.string(),
          type: v.string(), // "text" | "image" | "split" | "quote" | "list"
          eyebrow: v.optional(v.string()),
          heading: v.optional(v.string()),
          body: v.optional(v.string()),
          imageUrl: v.optional(v.string()),
          items: v.optional(v.array(v.string())),
        }),
      ),
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_order", ["order"]),

    /* ---------------------------------------------------------------- */
    /* Institutional content                                            */
    /* ---------------------------------------------------------------- */

    // Research publications. Public queries only ever return "published".
    publications: defineTable({
      slug: v.string(),
      title: v.string(),
      subtitle: v.optional(v.string()),
      abstract: v.string(),
      type: v.string(), // Research report | Policy brief | Working paper …
      clusterId: v.optional(v.string()),
      programmeId: v.optional(v.string()),
      authors: v.array(v.string()),
      countries: v.array(v.string()),
      keywords: v.array(v.string()),
      executiveSummary: v.optional(v.string()),
      findings: v.array(v.string()),
      recommendations: v.array(v.string()),
      methodology: v.optional(v.string()),
      references: v.array(v.string()),
      pdfUrl: v.optional(v.string()),
      pdfStorageId: v.optional(v.id("_storage")),
      status: v.string(), // draft | review | approved | published | archived
      featured: v.boolean(),
      publishedAt: v.optional(v.number()),
      updatedAt: v.number(),
      createdBy: v.optional(v.string()),
    })
      .index("by_slug", ["slug"])
      .index("by_status", ["status", "publishedAt"])
      .index("by_updated", ["updatedAt"]),

    // Editorial commentary (shorter, timely analysis).
    articles: defineTable({
      slug: v.string(),
      title: v.string(),
      subtitle: v.optional(v.string()),
      authorName: v.string(),
      authorRole: v.optional(v.string()),
      personId: v.optional(v.string()),
      category: v.string(),
      tags: v.array(v.string()),
      body: v.string(),
      readingMinutes: v.number(),
      imageUrl: v.optional(v.string()),
      references: v.array(v.string()),
      status: v.string(), // draft | review | factcheck | approved | published | archived
      publishedAt: v.optional(v.number()),
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_status", ["status", "publishedAt"]),

    // Institutional people directory.
    people: defineTable({
      slug: v.string(),
      name: v.string(),
      role: v.string(),
      tier: v.string(), // leadership | research | fellows | advisory | contributors
      bio: v.string(),
      expertise: v.array(v.string()),
      interests: v.array(v.string()),
      qualifications: v.optional(v.string()),
      affiliations: v.optional(v.string()),
      email: v.optional(v.string()),
      photoUrl: v.optional(v.string()),
      links: v.array(v.object({ label: v.string(), url: v.string() })),
      order: v.number(),
      published: v.boolean(),
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_published", ["published", "order"]),

    // Research projects / flagship instruments.
    projects: defineTable({
      slug: v.string(),
      title: v.string(),
      overview: v.string(),
      question: v.optional(v.string()),
      objectives: v.array(v.string()),
      programmeId: v.optional(v.string()),
      clusterId: v.optional(v.string()),
      scope: v.string(),
      team: v.array(v.string()),
      partners: v.array(v.string()),
      timeline: v.optional(v.string()),
      status: v.string(), // proposed | development | active | review | completed | archived
      outputs: v.array(v.string()),
      contact: v.optional(v.string()),
      published: v.boolean(),
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_published", ["published"]),

    // Dialogues, roundtables, lectures and other convenings.
    events: defineTable({
      slug: v.string(),
      title: v.string(),
      category: v.string(),
      theme: v.optional(v.string()),
      description: v.string(),
      startsAt: v.number(),
      endsAt: v.optional(v.number()),
      venue: v.optional(v.string()),
      mode: v.string(), // in-person | online | hybrid
      status: v.string(), // proposed | confirmed | completed | cancelled
      registrationOpen: v.boolean(),
      capacity: v.optional(v.number()),
      programme: v.array(v.object({ time: v.string(), title: v.string(), detail: v.optional(v.string()) })),
      speakers: v.array(v.object({ name: v.string(), role: v.optional(v.string()) })),
      resources: v.array(v.object({ label: v.string(), url: v.string() })),
      report: v.optional(v.string()),
      published: v.boolean(),
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_starts", ["startsAt"])
      .index("by_published", ["published", "startsAt"]),

    eventRegistrations: defineTable({
      eventId: v.id("events"),
      name: v.string(),
      email: v.string(),
      organisation: v.optional(v.string()),
      position: v.optional(v.string()),
      accessibility: v.optional(v.string()),
      consent: v.boolean(),
      status: v.string(), // registered | waitlisted | attended | cancelled
      createdAt: v.number(),
    })
      .index("by_event", ["eventId"])
      .index("by_created", ["createdAt"]),

    // Approved institutional partners only.
    partners: defineTable({
      name: v.string(),
      type: v.string(),
      country: v.optional(v.string()),
      url: v.optional(v.string()),
      description: v.optional(v.string()),
      status: v.string(), // approved | pending
      published: v.boolean(),
      updatedAt: v.number(),
    }).index("by_published", ["published"]),

    partnershipEnquiries: defineTable({
      organisation: v.string(),
      contactName: v.string(),
      email: v.string(),
      orgType: v.string(),
      country: v.string(),
      collaboration: v.string(),
      researchArea: v.optional(v.string()),
      description: v.string(),
      attachmentName: v.optional(v.string()),
      attachmentId: v.optional(v.id("_storage")),
      consent: v.boolean(),
      status: v.string(), // new | reviewing | accepted | declined
      notes: v.optional(v.string()),
      createdAt: v.number(),
    }).index("by_created", ["createdAt"]),

    // Fellowships, internships and other opportunities.
    opportunities: defineTable({
      slug: v.string(),
      title: v.string(),
      type: v.string(),
      description: v.string(),
      eligibility: v.string(),
      responsibilities: v.array(v.string()),
      qualifications: v.array(v.string()),
      duration: v.string(),
      location: v.string(),
      deadline: v.number(),
      status: v.string(), // draft | open | closed
      published: v.boolean(),
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_published", ["published", "deadline"]),

    applications: defineTable({
      opportunityId: v.id("opportunities"),
      name: v.string(),
      email: v.string(),
      phone: v.optional(v.string()),
      organisation: v.optional(v.string()),
      coverNote: v.string(),
      cvName: v.optional(v.string()),
      cvStorageId: v.optional(v.id("_storage")),
      links: v.optional(v.string()),
      consent: v.boolean(),
      status: v.string(), // received | screening | shortlisted | interview | offered | declined
      reviewerNotes: v.optional(v.string()),
      createdAt: v.number(),
    })
      .index("by_opportunity", ["opportunityId"])
      .index("by_created", ["createdAt"]),

    // Contact enquiries, categorised by purpose.
    enquiries: defineTable({
      name: v.string(),
      email: v.string(),
      organisation: v.optional(v.string()),
      category: v.string(),
      subject: v.string(),
      message: v.string(),
      consent: v.boolean(),
      status: v.string(), // new | in-progress | answered | closed
      createdAt: v.number(),
    }).index("by_created", ["createdAt"]),

    subscribers: defineTable({
      email: v.string(),
      name: v.optional(v.string()),
      consent: v.boolean(),
      source: v.string(),
      active: v.boolean(),
      createdAt: v.number(),
    }).index("by_email", ["email"]),

    // Verified policy records for the Kenya Policy Tracker.
    policyRecords: defineTable({
      title: v.string(),
      jurisdiction: v.string(), // ke | ea | africa | global
      institution: v.string(),
      sector: v.string(),
      publishedDate: v.optional(v.string()),
      adoptionDate: v.optional(v.string()),
      implementationPeriod: v.optional(v.string()),
      status: v.string(),
      legislation: v.optional(v.string()),
      objectives: v.array(v.string()),
      agencies: v.array(v.string()),
      sourceUrl: v.string(),
      verifiedAt: v.optional(v.string()),
      notes: v.optional(v.string()),
      programmeId: v.optional(v.string()),
      published: v.boolean(),
      updatedAt: v.number(),
    }).index("by_published", ["published"]),

    // Administrative activity log.
    auditLog: defineTable({
      actorEmail: v.string(),
      actorRole: v.optional(v.string()),
      action: v.string(),
      entity: v.string(),
      entityId: v.optional(v.string()),
      detail: v.optional(v.string()),
      at: v.number(),
    }).index("by_at", ["at"]),

    /* ---------------------------------------------------------------- */
    /* Kenya Policy Dialogues — event platform                           */
    /* Each edition is its own record so the convening can recur without */
    /* duplicating the identity or the participant data.                 */
    /* ---------------------------------------------------------------- */

    kpdEditions: defineTable({
      slug: v.string(), // "2027"
      title: v.string(), // "Kenya Policy Dialogues 2027"
      editionLabel: v.string(),
      theme: v.string(),
      tagline: v.string(),
      summary: v.string(),
      organiser: v.string(),
      status: v.string(), // proposed | confirmed | completed | archived
      dateLabel: v.optional(v.string()), // "To be confirmed" when unknown
      startsAt: v.optional(v.number()),
      endsAt: v.optional(v.number()),
      venue: v.optional(v.string()),
      city: v.string(),
      country: v.string(),
      format: v.optional(v.string()),
      registrationOpen: v.boolean(),
      registrationStatusLabel: v.optional(v.string()),
      capacity: v.optional(v.number()),
      waitlistEnabled: v.boolean(),
      programmePublished: v.boolean(),
      programmeNote: v.optional(v.string()),
      published: v.boolean(),
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_published", ["published", "startsAt"]),

    kpdThemes: defineTable({
      editionId: v.id("kpdEditions"),
      slug: v.string(),
      track: v.number(), // 1–6
      title: v.string(),
      shortTitle: v.string(),
      summary: v.string(),
      context: v.optional(v.string()),
      guidingQuestion: v.string(),
      topics: v.array(v.string()),
      questions: v.array(v.string()),
      order: v.number(),
      published: v.boolean(),
      updatedAt: v.number(),
    })
      .index("by_edition", ["editionId", "order"])
      .index("by_slug", ["editionId", "slug"]),

    kpdSessions: defineTable({
      editionId: v.id("kpdEditions"),
      slug: v.string(),
      title: v.string(),
      subtitle: v.optional(v.string()),
      description: v.string(),
      format: v.string(), // opening | keynote | plenary | panel | roundtable | dialogue | research | closing | networking
      themeSlug: v.optional(v.string()),
      dayLabel: v.optional(v.string()),
      startTime: v.optional(v.string()),
      endTime: v.optional(v.string()),
      room: v.optional(v.string()),
      objectives: v.array(v.string()),
      policyQuestions: v.array(v.string()),
      moderatorId: v.optional(v.id("kpdSpeakers")),
      speakerIds: v.array(v.id("kpdSpeakers")),
      materials: v.array(v.object({ label: v.string(), url: v.string() })),
      status: v.string(), // draft | provisional | confirmed
      updated: v.boolean(),
      order: v.number(),
      published: v.boolean(),
      updatedAt: v.number(),
    })
      .index("by_edition", ["editionId", "order"])
      .index("by_slug", ["editionId", "slug"]),

    kpdSpeakers: defineTable({
      editionId: v.id("kpdEditions"),
      slug: v.string(),
      name: v.string(),
      designation: v.string(),
      organisation: v.string(),
      category: v.string(), // keynote | panellist | moderator | researcher | discussant | institutional | guest
      bio: v.string(),
      background: v.optional(v.string()),
      interests: v.array(v.string()),
      publications: v.array(v.string()),
      photoUrl: v.optional(v.string()),
      links: v.array(v.object({ label: v.string(), url: v.string() })),
      sessionSlugs: v.array(v.string()),
      themeSlugs: v.array(v.string()),
      confirmation: v.string(), // invited | confirmed | declined
      featured: v.boolean(),
      mediaNotes: v.optional(v.string()),
      published: v.boolean(),
      updatedAt: v.number(),
    })
      .index("by_edition", ["editionId"])
      .index("by_slug", ["editionId", "slug"]),

    kpdRegistrations: defineTable({
      editionId: v.id("kpdEditions"),
      reference: v.string(),
      name: v.string(),
      email: v.string(),
      phone: v.string(),
      organisation: v.string(),
      jobTitle: v.string(),
      country: v.string(),
      county: v.optional(v.string()),
      category: v.string(),
      interests: v.array(v.string()),
      accessibility: v.optional(v.string()),
      dietary: v.optional(v.string()),
      referral: v.optional(v.string()),
      consent: v.boolean(),
      updatesConsent: v.boolean(),
      status: v.string(), // received | confirmed | waitlisted | cancelled
      attendance: v.string(), // not_checked_in | checked_in
      checkedInAt: v.optional(v.number()),
      emailSentAt: v.optional(v.number()),
      notes: v.optional(v.string()),
      createdAt: v.number(),
    })
      .index("by_edition", ["editionId", "createdAt"])
      .index("by_reference", ["editionId", "reference"])
      .index("by_email", ["editionId", "email"]),

    kpdPartners: defineTable({
      editionId: v.id("kpdEditions"),
      name: v.string(),
      category: v.string(),
      logoUrl: v.optional(v.string()),
      url: v.optional(v.string()),
      description: v.optional(v.string()),
      status: v.string(), // pending | approved | declined
      benefits: v.array(v.string()),
      contactEmail: v.optional(v.string()),
      published: v.boolean(),
      updatedAt: v.number(),
    })
      .index("by_edition", ["editionId"]),

    kpdPartnershipEnquiries: defineTable({
      editionId: v.id("kpdEditions"),
      organisation: v.string(),
      contactName: v.string(),
      email: v.string(),
      phone: v.string(),
      orgType: v.string(),
      interests: v.array(v.string()),
      contribution: v.optional(v.string()),
      areas: v.string(),
      message: v.string(),
      attachmentName: v.optional(v.string()),
      attachmentId: v.optional(v.id("_storage")),
      consent: v.boolean(),
      status: v.string(), // new | reviewing | proposed | agreed | declined
      owner: v.optional(v.string()),
      notes: v.optional(v.string()),
      createdAt: v.number(),
    }).index("by_created", ["createdAt"]),

    kpdSponsorshipPackages: defineTable({
      editionId: v.id("kpdEditions"),
      name: v.string(),
      amountLabel: v.optional(v.string()),
      benefits: v.array(v.string()),
      speaking: v.boolean(),
      exhibition: v.boolean(),
      invitations: v.optional(v.number()),
      availability: v.string(), // open | limited | closed
      order: v.number(),
      published: v.boolean(),
      updatedAt: v.number(),
    }).index("by_edition", ["editionId", "order"]),

    kpdMediaApplications: defineTable({
      editionId: v.id("kpdEditions"),
      name: v.string(),
      outlet: v.string(),
      position: v.string(),
      email: v.string(),
      phone: v.string(),
      mediaCategory: v.string(),
      requirements: v.optional(v.string()),
      credentialsName: v.optional(v.string()),
      credentialsId: v.optional(v.id("_storage")),
      consent: v.boolean(),
      status: v.string(), // new | approved | declined
      notes: v.optional(v.string()),
      createdAt: v.number(),
    }).index("by_created", ["createdAt"]),

    kpdResources: defineTable({
      editionId: v.id("kpdEditions"),
      slug: v.string(),
      title: v.string(),
      description: v.string(),
      category: v.string(),
      authorOrg: v.string(),
      dateLabel: v.optional(v.string()),
      themeSlug: v.optional(v.string()),
      sessionSlug: v.optional(v.string()),
      fileUrl: v.optional(v.string()),
      externalUrl: v.optional(v.string()),
      citation: v.optional(v.string()),
      status: v.string(), // draft | published
      downloads: v.number(),
      updatedAt: v.number(),
    })
      .index("by_edition", ["editionId", "updatedAt"])
      .index("by_slug", ["editionId", "slug"]),

    kpdArticles: defineTable({
      editionId: v.id("kpdEditions"),
      slug: v.string(),
      title: v.string(),
      subtitle: v.optional(v.string()),
      author: v.string(),
      category: v.string(),
      body: v.string(),
      imageUrl: v.optional(v.string()),
      themeSlug: v.optional(v.string()),
      published: v.boolean(),
      publishedAt: v.optional(v.number()),
      updatedAt: v.number(),
    })
      .index("by_edition", ["editionId", "updatedAt"])
      .index("by_slug", ["editionId", "slug"]),

    kpdSubscribers: defineTable({
      editionId: v.optional(v.id("kpdEditions")),
      name: v.optional(v.string()),
      email: v.string(),
      organisation: v.optional(v.string()),
      interests: v.array(v.string()),
      consent: v.boolean(),
      source: v.string(),
      createdAt: v.number(),
    }).index("by_email", ["email"]),

    kpdEnquiries: defineTable({
      editionId: v.optional(v.id("kpdEditions")),
      name: v.string(),
      email: v.string(),
      organisation: v.optional(v.string()),
      category: v.string(),
      subject: v.string(),
      message: v.string(),
      consent: v.boolean(),
      status: v.string(), // new | in-progress | answered | closed
      createdAt: v.number(),
    }).index("by_created", ["createdAt"]),

    kpdNotifications: defineTable({
      editionId: v.optional(v.id("kpdEditions")),
      kind: v.string(),
      recipient: v.string(),
      subject: v.string(),
      status: v.string(), // sent | failed | skipped
      detail: v.optional(v.string()),
      registrationId: v.optional(v.id("kpdRegistrations")),
      createdAt: v.number(),
    }).index("by_created", ["createdAt"]),

    signals: defineTable({
      countryId: v.string(), // lowercase ISO-2, matches src/lib/mapData.ts
      kind: v.string(), // SignalKind — see src/lib/radar.ts
      title: v.string(),
      body: v.string(),
      source: v.string(),
      severity: v.number(), // 1–3, mirrors SIGNAL_KINDS weight
      delta: v.array(
        v.object({
          dimension: v.string(), // SignalDimension
          step: v.number(), // -3..+3 movement applied to the baseline
        }),
      ),
      at: v.number(), // creation ms
    })
      .index("by_at", ["at"])
      .index("by_country", ["countryId", "at"]),
  },
  {
    // Validation is off deliberately: the observatory tables predate the
    // institutional schema and hold heterogeneous field sets. New tables
    // above are still written through typed validators in their mutations.
    schemaValidation: false,
  },
);

export default schema;
