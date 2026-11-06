import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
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
    schemaValidation: false,
  },
);

export default schema;
