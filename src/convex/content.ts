/**
 * Institutional content: publications, editorial commentary, people,
 * projects, events, opportunities, partners and policy records.
 *
 * Every public query filters to published/approved records only. Every
 * administrative mutation re-checks a role permission on the server and
 * writes an audit-log entry. The UI is never the security boundary.
 */

import { v } from "convex/values";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { isEmailAllowed } from "./auth/allowlist";
import { hasPermission, permissionsForRole, type Permission } from "./auth/roles";

/* ------------------------------------------------------------------ */
/* Identity and authorisation                                          */
/* ------------------------------------------------------------------ */

export async function resolveActor(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) return null;
  const user = await ctx.db.get(userId);
  if (!user) return null;
  const email = (user.email ?? "").trim();
  // Allowlisted institutional accounts hold full control, independent of the
  // stored role row, so a fresh deployment is never locked out.
  const role = isEmailAllowed(email) ? "super_admin" : (user.role ?? "viewer");
  return { userId, email, role, name: user.name ?? "" };
}

export async function requirePermission(
  ctx: MutationCtx | QueryCtx,
  permission: Permission,
) {
  const actor = await resolveActor(ctx);
  if (!actor) throw new Error("Sign in required.");
  if (!hasPermission(actor.role, permission)) {
    throw new Error("Your account does not have permission for this action.");
  }
  return actor;
}

async function audit(
  ctx: MutationCtx,
  actor: { email: string; role: string },
  action: string,
  entity: string,
  entityId?: string,
  detail?: string,
) {
  await ctx.db.insert("auditLog", {
    actorEmail: actor.email,
    actorRole: actor.role,
    action,
    entity,
    entityId,
    detail,
    at: Date.now(),
  });
}

function normaliseSlug(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
  return cleaned || `${fallback}-${Date.now().toString(36)}`;
}

/* ------------------------------------------------------------------ */
/* Access descriptor for the admin interface                           */
/* ------------------------------------------------------------------ */

export const myAccess = query({
  args: {},
  handler: async (ctx) => {
    const actor = await resolveActor(ctx);
    if (!actor) return { signedIn: false, role: "", permissions: [] as string[] };
    return {
      signedIn: true,
      email: actor.email,
      name: actor.name,
      role: actor.role,
      permissions: permissionsForRole(actor.role) as string[],
    };
  },
});

/* ------------------------------------------------------------------ */
/* Public catalogue queries                                            */
/* ------------------------------------------------------------------ */

const PUBLIC_PUBLICATION = "published";
const PUBLIC_ARTICLE = "published";

export const listPublications = query({
  args: {
    q: v.optional(v.string()),
    type: v.optional(v.string()),
    clusterId: v.optional(v.string()),
    programmeId: v.optional(v.string()),
    country: v.optional(v.string()),
    year: v.optional(v.number()),
    author: v.optional(v.string()),
    featuredOnly: v.optional(v.boolean()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("publications")
      .withIndex("by_status", (q) => q.eq("status", PUBLIC_PUBLICATION))
      .order("desc")
      .collect();

    const needle = args.q?.trim().toLowerCase() ?? "";
    const filtered = rows.filter((r) => {
      if (needle) {
        const haystack = [
          r.title,
          r.subtitle ?? "",
          r.abstract,
          r.keywords.join(" "),
          r.authors.join(" "),
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      if (args.type && r.type !== args.type) return false;
      if (args.clusterId && r.clusterId !== args.clusterId) return false;
      if (args.programmeId && r.programmeId !== args.programmeId) return false;
      if (args.country && !r.countries.includes(args.country)) return false;
      if (args.year && r.publishedAt) {
        if (new Date(r.publishedAt).getFullYear() !== args.year) return false;
      }
      if (args.author) {
        const a = args.author.toLowerCase();
        if (!r.authors.some((name) => name.toLowerCase().includes(a))) return false;
      }
      if (args.featuredOnly && !r.featured) return false;
      return true;
    });

    return args.limit ? filtered.slice(0, args.limit) : filtered;
  },
});

export const getPublication = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const record = await ctx.db
      .query("publications")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (!record) return null;
    if (record.status === PUBLIC_PUBLICATION) return record;
    const actor = await resolveActor(ctx);
    if (actor && hasPermission(actor.role, "publications.manage")) return record;
    return null;
  },
});

export const listArticles = query({
  args: {
    q: v.optional(v.string()),
    category: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("articles")
      .withIndex("by_status", (q) => q.eq("status", PUBLIC_ARTICLE))
      .order("desc")
      .collect();
    const needle = args.q?.trim().toLowerCase() ?? "";
    const filtered = rows.filter((r) => {
      if (args.category && r.category !== args.category) return false;
      if (!needle) return true;
      return [r.title, r.subtitle ?? "", r.body, r.tags.join(" "), r.authorName]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
    return args.limit ? filtered.slice(0, args.limit) : filtered;
  },
});

export const getArticle = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const record = await ctx.db
      .query("articles")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (!record) return null;
    if (record.status === PUBLIC_ARTICLE) return record;
    const actor = await resolveActor(ctx);
    if (actor && hasPermission(actor.role, "articles.manage")) return record;
    return null;
  },
});

export const listPeople = query({
  args: { tier: v.optional(v.string()), publishedOnly: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("people")
      .withIndex("by_published", (q) => q.eq("published", true))
      .collect();
    rows.sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
    return args.tier ? rows.filter((r) => r.tier === args.tier) : rows;
  },
});

export const getPerson = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const person = await ctx.db
      .query("people")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (!person) return null;
    if (!person.published) {
      const actor = await resolveActor(ctx);
      if (!actor || !hasPermission(actor.role, "people.manage")) return null;
    }
    return person;
  },
});

export const listProjects = query({
  args: { programmeId: v.optional(v.string()), status: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("projects")
      .withIndex("by_published", (q) => q.eq("published", true))
      .collect();
    return rows.filter((r) => {
      if (args.programmeId && r.programmeId !== args.programmeId) return false;
      if (args.status && r.status !== args.status) return false;
      return true;
    });
  },
});

export const getProject = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const record = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (!record) return null;
    if (!record.published) {
      const actor = await resolveActor(ctx);
      if (!actor || !hasPermission(actor.role, "projects.manage")) return null;
    }
    return record;
  },
});

export const listEvents = query({
  args: { category: v.optional(v.string()), includePast: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("events")
      .withIndex("by_published", (q) => q.eq("published", true))
      .collect();
    const now = Date.now();
    const filtered = rows.filter((r) => {
      if (args.category && r.category !== args.category) return false;
      if (args.includePast === false && r.startsAt < now) return false;
      return true;
    });
    return filtered.sort((a, b) => a.startsAt - b.startsAt);
  },
});

export const getEvent = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const record = await ctx.db
      .query("events")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (!record) return null;
    if (!record.published) {
      const actor = await resolveActor(ctx);
      if (!actor || !hasPermission(actor.role, "events.manage")) return null;
    }
    return record;
  },
});

export const listOpportunities = query({
  args: { includeClosed: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("opportunities")
      .withIndex("by_published", (q) => q.eq("published", true))
      .collect();
    const now = Date.now();
    return rows.filter((r) => {
      if (args.includeClosed) return true;
      return r.status === "open" && r.deadline >= now;
    });
  },
});

export const getOpportunity = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const record = await ctx.db
      .query("opportunities")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (!record) return null;
    if (!record.published) {
      const actor = await resolveActor(ctx);
      if (!actor || !hasPermission(actor.role, "opportunities.manage")) return null;
    }
    return record;
  },
});

export const listPartners = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("partners")
      .withIndex("by_published", (q) => q.eq("published", true))
      .collect();
    return rows.filter((r) => r.status === "approved");
  },
});

export const listPolicyRecords = query({
  args: { jurisdiction: v.optional(v.string()), programmeId: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query("policyRecords")
      .withIndex("by_published", (q) => q.eq("published", true))
      .collect();
    return rows.filter((r) => {
      if (args.jurisdiction && r.jurisdiction !== args.jurisdiction) return false;
      if (args.programmeId && r.programmeId !== args.programmeId) return false;
      return true;
    });
  },
});

/** Cross-entity public search. Unpublished records never enter the index. */
export const searchAll = query({
  args: { q: v.string() },
  handler: async (ctx, { q }) => {
    const needle = q.trim().toLowerCase();
    if (needle.length < 2) return [];
    const match = (...parts: string[]) =>
      parts.join(" ").toLowerCase().includes(needle);

    const [pubs, arts, people, projects, events, opps, policies] = await Promise.all([
      ctx.db
        .query("publications")
        .withIndex("by_status", (q2) => q2.eq("status", "published"))
        .collect(),
      ctx.db
        .query("articles")
        .withIndex("by_status", (q2) => q2.eq("status", "published"))
        .collect(),
      ctx.db.query("people").withIndex("by_published", (q2) => q2.eq("published", true)).collect(),
      ctx.db.query("projects").withIndex("by_published", (q2) => q2.eq("published", true)).collect(),
      ctx.db.query("events").withIndex("by_published", (q2) => q2.eq("published", true)).collect(),
      ctx.db
        .query("opportunities")
        .withIndex("by_published", (q2) => q2.eq("published", true))
        .collect(),
      ctx.db
        .query("policyRecords")
        .withIndex("by_published", (q2) => q2.eq("published", true))
        .collect(),
    ]);

    const results: Array<{
      kind: string;
      title: string;
      meta: string;
      href: string;
    }> = [];

    for (const r of pubs) {
      if (match(r.title, r.abstract, r.keywords.join(" "), r.authors.join(" "))) {
        results.push({
          kind: "Publication",
          title: r.title,
          meta: [r.type, r.authors[0]].filter(Boolean).join(" · "),
          href: `/publications/${r.slug}`,
        });
      }
    }
    for (const r of arts) {
      if (match(r.title, r.body, r.tags.join(" "), r.authorName)) {
        results.push({
          kind: "Commentary",
          title: r.title,
          meta: [r.category, r.authorName].filter(Boolean).join(" · "),
          href: `/insights/${r.slug}`,
        });
      }
    }
    for (const r of people) {
      if (match(r.name, r.role, r.expertise.join(" "))) {
        results.push({
          kind: "Person",
          title: r.name,
          meta: r.role,
          href: `/people/${r.slug}`,
        });
      }
    }
    for (const r of projects) {
      if (match(r.title, r.overview, r.outputs.join(" "))) {
        results.push({
          kind: "Project",
          title: r.title,
          meta: r.status,
          href: `/projects/${r.slug}`,
        });
      }
    }
    for (const r of events) {
      if (match(r.title, r.description, r.theme ?? "")) {
        results.push({
          kind: "Event",
          title: r.title,
          meta: r.category,
          href: `/events/${r.slug}`,
        });
      }
    }
    for (const r of opps) {
      if (match(r.title, r.description, r.type)) {
        results.push({
          kind: "Opportunity",
          title: r.title,
          meta: r.type,
          href: `/get-involved/${r.slug}`,
        });
      }
    }
    for (const r of policies) {
      if (match(r.title, r.institution, r.sector)) {
        results.push({
          kind: "Policy record",
          title: r.title,
          meta: [r.institution, r.status].filter(Boolean).join(" · "),
          href: `/policy-tracker?record=${encodeURIComponent(r._id)}`,
        });
      }
    }
    return results.slice(0, 40);
  },
});

/* ------------------------------------------------------------------ */
/* Administrative reads                                                */
/* ------------------------------------------------------------------ */

export const adminOverview = query({
  args: {},
  handler: async (ctx) => {
    const actor = await resolveActor(ctx);
    if (!actor) return null;
    if (permissionsForRole(actor.role).length === 0) return null;

    const [
      pubs,
      arts,
      people,
      projects,
      events,
      registrations,
      opps,
      apps,
      enquiries,
      partnerships,
      subscribers,
      policies,
      partners,
    ] = await Promise.all([
      ctx.db.query("publications").collect(),
      ctx.db.query("articles").collect(),
      ctx.db.query("people").collect(),
      ctx.db.query("projects").collect(),
      ctx.db.query("events").collect(),
      ctx.db.query("eventRegistrations").collect(),
      ctx.db.query("opportunities").collect(),
      ctx.db.query("applications").collect(),
      ctx.db.query("enquiries").collect(),
      ctx.db.query("partnershipEnquiries").collect(),
      ctx.db.query("subscribers").collect(),
      ctx.db.query("policyRecords").collect(),
      ctx.db.query("partners").collect(),
    ]);

    return {
      role: actor.role,
      publications: {
        total: pubs.length,
        published: pubs.filter((r) => r.status === "published").length,
        drafts: pubs.filter((r) => r.status === "draft").length,
        awaitingReview: pubs.filter((r) => r.status === "review").length,
      },
      articles: {
        total: arts.length,
        published: arts.filter((r) => r.status === "published").length,
        awaitingReview: arts.filter((r) => r.status === "review" || r.status === "factcheck")
          .length,
      },
      people: {
        total: people.length,
        published: people.filter((r) => r.published).length,
      },
      projects: {
        total: projects.length,
        active: projects.filter((r) => r.status === "active").length,
      },
      events: {
        total: events.length,
        upcoming: events.filter((r) => r.startsAt >= Date.now() && r.published).length,
        registrations: registrations.length,
      },
      opportunities: {
        total: opps.length,
        open: opps.filter((r) => r.status === "open" && r.deadline >= Date.now()).length,
        applications: apps.length,
      },
      enquiries: {
        contact: enquiries.length,
        newContact: enquiries.filter((r) => r.status === "new").length,
        partnerships: partnerships.length,
        newPartnerships: partnerships.filter((r) => r.status === "new").length,
      },
      subscribers: subscribers.filter((r) => r.active).length,
      policyRecords: {
        total: policies.length,
        published: policies.filter((r) => r.published).length,
      },
      partners: partners.filter((r) => r.status === "approved").length,
    };
  },
});

export const adminPublications = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "publications.manage");
    const rows = await ctx.db.query("publications").withIndex("by_updated").order("desc").collect();
    return rows;
  },
});

export const adminArticles = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "articles.manage");
    const rows = await ctx.db.query("articles").collect();
    return rows.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const adminPeople = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "people.manage");
    const rows = await ctx.db.query("people").collect();
    return rows.sort((a, b) => a.order - b.order);
  },
});

export const adminProjects = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "projects.manage");
    return await ctx.db.query("projects").collect();
  },
});

export const adminEvents = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "events.manage");
    const rows = await ctx.db.query("events").collect();
    return rows.sort((a, b) => b.startsAt - a.startsAt);
  },
});

export const adminOpportunities = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "opportunities.manage");
    const rows = await ctx.db.query("opportunities").collect();
    return rows.sort((a, b) => b.deadline - a.deadline);
  },
});

export const adminPartners = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "partners.manage");
    return await ctx.db.query("partners").collect();
  },
});

export const adminPolicyRecords = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "observatory.manage");
    const rows = await ctx.db.query("policyRecords").collect();
    return rows.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const adminAudit = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, { limit }) => {
    await requirePermission(ctx, "audit.view");
    const rows = await ctx.db.query("auditLog").withIndex("by_at").order("desc").collect();
    return rows.slice(0, limit ?? 100);
  },
});

export const adminUsers = query({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "users.manage");
    const rows = await ctx.db.query("users").collect();
    return rows.map((u) => ({
      _id: u._id,
      name: u.name ?? "",
      email: u.email ?? "",
      role: u.role ?? "viewer",
    }));
  },
});

/* ------------------------------------------------------------------ */
/* Administrative writes                                               */
/* ------------------------------------------------------------------ */

const publicationFields = {
  slug: v.optional(v.string()),
  title: v.string(),
  subtitle: v.optional(v.string()),
  abstract: v.string(),
  type: v.string(),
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
  featured: v.boolean(),
};

export const savePublication = mutation({
  args: {
    id: v.optional(v.id("publications")),
    status: v.string(),
    ...publicationFields,
  },
  handler: async (ctx, args) => {
    const actor = await requirePermission(ctx, "publications.manage");
    const { id, status, ...fields } = args;
    if (status === "published" && !hasPermission(actor.role, "publications.approve")) {
      throw new Error("Only an approver can publish a record. Submit it for review first.");
    }
    const slug = normaliseSlug(args.slug || args.title, "publication");
    const clash = await ctx.db
      .query("publications")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (clash && clash._id !== id) throw new Error(`The slug “${slug}” is already in use.`);

    const now = Date.now();
    const patch = {
      ...fields,
      slug,
      subtitle: fields.subtitle?.trim() || undefined,
      executiveSummary: fields.executiveSummary?.trim() || undefined,
      methodology: fields.methodology?.trim() || undefined,
      pdfUrl: fields.pdfUrl?.trim() || undefined,
      status,
      publishedAt: status === "published" ? (clash?.publishedAt ?? now) : clash?.publishedAt,
      updatedAt: now,
    };

    if (id) {
      await ctx.db.patch(id, patch);
      await audit(ctx, actor, "publication.update", "publication", id, `${args.title} → ${status}`);
      return { id, slug };
    }
    const newId = await ctx.db.insert("publications", { ...patch, createdBy: actor.email });
    await audit(ctx, actor, "publication.create", "publication", newId, args.title);
    return { id: newId, slug };
  },
});

export const setPublicationStatus = mutation({
  args: { id: v.id("publications"), status: v.string() },
  handler: async (ctx, { id, status }) => {
    const actor = await requirePermission(ctx, "publications.manage");
    const record = await ctx.db.get(id);
    if (!record) throw new Error("Record not found.");
    if (status === "published" && !hasPermission(actor.role, "publications.approve")) {
      throw new Error("Only an approver can publish a record.");
    }
    await ctx.db.patch(id, {
      status,
      publishedAt: status === "published" ? (record.publishedAt ?? Date.now()) : record.publishedAt,
      updatedAt: Date.now(),
    });
    await audit(ctx, actor, "publication.status", "publication", id, `${record.status} → ${status}`);
    return { status };
  },
});

export const setPublicationFeatured = mutation({
  args: { id: v.id("publications"), featured: v.boolean() },
  handler: async (ctx, { id, featured }) => {
    const actor = await requirePermission(ctx, "publications.manage");
    await ctx.db.patch(id, { featured, updatedAt: Date.now() });
    await audit(ctx, actor, "publication.feature", "publication", id, String(featured));
  },
});

export const deletePublication = mutation({
  args: { id: v.id("publications") },
  handler: async (ctx, { id }) => {
    const actor = await requirePermission(ctx, "publications.manage");
    const record = await ctx.db.get(id);
    await ctx.db.delete(id);
    await audit(ctx, actor, "publication.delete", "publication", id, record?.title);
  },
});

export const saveArticle = mutation({
  args: {
    id: v.optional(v.id("articles")),
    slug: v.optional(v.string()),
    title: v.string(),
    subtitle: v.optional(v.string()),
    authorName: v.string(),
    authorRole: v.optional(v.string()),
    category: v.string(),
    tags: v.array(v.string()),
    body: v.string(),
    imageUrl: v.optional(v.string()),
    references: v.array(v.string()),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const actor = await requirePermission(ctx, "articles.manage");
    const { id, ...fields } = args;
    if (fields.status === "published" && !hasPermission(actor.role, "articles.approve")) {
      throw new Error("Only an editor with approval rights can publish commentary.");
    }
    const slug = normaliseSlug(args.slug || args.title, "article");
    const existing = await ctx.db
      .query("articles")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing && existing._id !== id) throw new Error(`The slug “${slug}” is already in use.`);

    const words = fields.body.trim().split(/\s+/).filter(Boolean).length;
    const now = Date.now();
    const patch = {
      ...fields,
      subtitle: fields.subtitle?.trim() || undefined,
      authorRole: fields.authorRole?.trim() || undefined,
      imageUrl: fields.imageUrl?.trim() || undefined,
      slug,
      readingMinutes: Math.max(1, Math.round(words / 220)),
      publishedAt: fields.status === "published" ? (existing?.publishedAt ?? now) : existing?.publishedAt,
      updatedAt: now,
    };
    if (id) {
      await ctx.db.patch(id, patch);
      await audit(ctx, actor, "article.update", "article", id, `${args.title} → ${args.status}`);
      return { id, slug };
    }
    const newId = await ctx.db.insert("articles", patch);
    await audit(ctx, actor, "article.create", "article", newId, args.title);
    return { id: newId, slug };
  },
});

export const deleteArticle = mutation({
  args: { id: v.id("articles") },
  handler: async (ctx, { id }) => {
    const actor = await requirePermission(ctx, "articles.manage");
    await ctx.db.delete(id);
    await audit(ctx, actor, "article.delete", "article", id);
  },
});

export const savePerson = mutation({
  args: {
    id: v.optional(v.id("people")),
    slug: v.optional(v.string()),
    name: v.string(),
    role: v.string(),
    tier: v.string(),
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
  },
  handler: async (ctx, args) => {
    const actor = await requirePermission(ctx, "people.manage");
    const { id, ...fields } = args;
    const slug = normaliseSlug(args.slug || args.name, "person");
    const existing = await ctx.db
      .query("people")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing && existing._id !== id) throw new Error(`The slug “${slug}” is already in use.`);
    const patch = {
      ...fields,
      slug,
      qualifications: fields.qualifications?.trim() || undefined,
      affiliations: fields.affiliations?.trim() || undefined,
      email: fields.email?.trim() || undefined,
      photoUrl: fields.photoUrl?.trim() || undefined,
      updatedAt: Date.now(),
    };
    if (id) {
      await ctx.db.patch(id, patch);
      await audit(ctx, actor, "person.update", "person", id, fields.name);
      return { id, slug };
    }
    const newId = await ctx.db.insert("people", patch);
    await audit(ctx, actor, "person.create", "person", newId, fields.name);
    return { id: newId, slug };
  },
});

export const deletePerson = mutation({
  args: { id: v.id("people") },
  handler: async (ctx, { id }) => {
    const actor = await requirePermission(ctx, "people.manage");
    await ctx.db.delete(id);
    await audit(ctx, actor, "person.delete", "person", id);
  },
});

export const saveProject = mutation({
  args: {
    id: v.optional(v.id("projects")),
    slug: v.optional(v.string()),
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
    status: v.string(),
    outputs: v.array(v.string()),
    contact: v.optional(v.string()),
    published: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requirePermission(ctx, "projects.manage");
    const { id, ...fields } = args;
    const slug = normaliseSlug(args.slug || args.title, "project");
    const existing = await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing && existing._id !== id) throw new Error(`The slug “${slug}” is already in use.`);
    const patch = {
      ...fields,
      slug,
      question: fields.question?.trim() || undefined,
      programmeId: fields.programmeId?.trim() || undefined,
      clusterId: fields.clusterId?.trim() || undefined,
      timeline: fields.timeline?.trim() || undefined,
      contact: fields.contact?.trim() || undefined,
      updatedAt: Date.now(),
    };
    if (id) {
      await ctx.db.patch(id, patch);
      await audit(ctx, actor, "project.update", "project", id, fields.title);
      return { id, slug };
    }
    const newId = await ctx.db.insert("projects", patch);
    await audit(ctx, actor, "project.create", "project", newId, fields.title);
    return { id: newId, slug };
  },
});

export const deleteProject = mutation({
  args: { id: v.id("projects") },
  handler: async (ctx, { id }) => {
    const actor = await requirePermission(ctx, "projects.manage");
    await ctx.db.delete(id);
    await audit(ctx, actor, "project.delete", "project", id);
  },
});

const programmeLineValidator = v.object({
  time: v.string(),
  title: v.string(),
  detail: v.optional(v.string()),
});

export const saveEvent = mutation({
  args: {
    id: v.optional(v.id("events")),
    slug: v.optional(v.string()),
    title: v.string(),
    category: v.string(),
    theme: v.optional(v.string()),
    description: v.string(),
    startsAt: v.number(),
    endsAt: v.optional(v.number()),
    venue: v.optional(v.string()),
    mode: v.string(),
    status: v.string(),
    registrationOpen: v.boolean(),
    capacity: v.optional(v.number()),
    programme: v.array(programmeLineValidator),
    speakers: v.array(v.object({ name: v.string(), role: v.optional(v.string()) })),
    resources: v.array(v.object({ label: v.string(), url: v.string() })),
    report: v.optional(v.string()),
    published: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requirePermission(ctx, "events.manage");
    const { id, ...fields } = args;
    const slug = normaliseSlug(args.slug || args.title, "event");
    const existing = await ctx.db
      .query("events")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing && existing._id !== id) throw new Error(`The slug “${slug}” is already in use.`);
    const patch = {
      ...fields,
      slug,
      theme: fields.theme?.trim() || undefined,
      venue: fields.venue?.trim() || undefined,
      report: fields.report?.trim() || undefined,
      registrationOpen: fields.status === "confirmed" ? fields.registrationOpen : false,
      updatedAt: Date.now(),
    };
    if (id) {
      await ctx.db.patch(id, patch);
      await audit(ctx, actor, "event.update", "event", id, fields.title);
      return { id, slug };
    }
    const newId = await ctx.db.insert("events", patch);
    await audit(ctx, actor, "event.create", "event", newId, fields.title);
    return { id: newId, slug };
  },
});

export const deleteEvent = mutation({
  args: { id: v.id("events") },
  handler: async (ctx, { id }) => {
    const actor = await requirePermission(ctx, "events.manage");
    await ctx.db.delete(id);
    await audit(ctx, actor, "event.delete", "event", id);
  },
});

export const saveOpportunity = mutation({
  args: {
    id: v.optional(v.id("opportunities")),
    slug: v.optional(v.string()),
    title: v.string(),
    type: v.string(),
    description: v.string(),
    eligibility: v.string(),
    responsibilities: v.array(v.string()),
    qualifications: v.array(v.string()),
    duration: v.string(),
    location: v.string(),
    deadline: v.number(),
    status: v.string(),
    published: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requirePermission(ctx, "opportunities.manage");
    const { id, ...fields } = args;
    const slug = normaliseSlug(args.slug || args.title, "opportunity");
    const existing = await ctx.db
      .query("opportunities")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing && existing._id !== id) throw new Error(`The slug “${slug}” is already in use.`);
    const patch = { ...fields, slug, updatedAt: Date.now() };
    if (id) {
      await ctx.db.patch(id, patch);
      await audit(ctx, actor, "opportunity.update", "opportunity", id, fields.title);
      return { id, slug };
    }
    const newId = await ctx.db.insert("opportunities", patch);
    await audit(ctx, actor, "opportunity.create", "opportunity", newId, fields.title);
    return { id: newId, slug };
  },
});

export const deleteOpportunity = mutation({
  args: { id: v.id("opportunities") },
  handler: async (ctx, { id }) => {
    const actor = await requirePermission(ctx, "opportunities.manage");
    await ctx.db.delete(id);
    await audit(ctx, actor, "opportunity.delete", "opportunity", id);
  },
});

export const savePartner = mutation({
  args: {
    id: v.optional(v.id("partners")),
    name: v.string(),
    type: v.string(),
    country: v.optional(v.string()),
    url: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.string(),
    published: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requirePermission(ctx, "partners.manage");
    const { id, ...fields } = args;
    const patch = {
      ...fields,
      country: fields.country?.trim() || undefined,
      url: fields.url?.trim() || undefined,
      description: fields.description?.trim() || undefined,
      updatedAt: Date.now(),
    };
    if (id) {
      await ctx.db.patch(id, patch);
      await audit(ctx, actor, "partner.update", "partner", id, fields.name);
      return id;
    }
    const newId = await ctx.db.insert("partners", patch);
    await audit(ctx, actor, "partner.create", "partner", newId, fields.name);
    return newId;
  },
});

export const deletePartner = mutation({
  args: { id: v.id("partners") },
  handler: async (ctx, { id }) => {
    const actor = await requirePermission(ctx, "partners.manage");
    await ctx.db.delete(id);
    await audit(ctx, actor, "partner.delete", "partner", id);
  },
});

export const savePolicyRecord = mutation({
  args: {
    id: v.optional(v.id("policyRecords")),
    title: v.string(),
    jurisdiction: v.string(),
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
  },
  handler: async (ctx, args) => {
    const actor = await requirePermission(ctx, "observatory.manage");
    const { id, ...fields } = args;
    if (fields.published && !fields.sourceUrl.trim()) {
      throw new Error("A policy record needs an official source before it can be published.");
    }
    const patch = {
      ...fields,
      sourceUrl: fields.sourceUrl.trim(),
      publishedDate: fields.publishedDate?.trim() || undefined,
      adoptionDate: fields.adoptionDate?.trim() || undefined,
      implementationPeriod: fields.implementationPeriod?.trim() || undefined,
      legislation: fields.legislation?.trim() || undefined,
      verifiedAt: fields.verifiedAt?.trim() || undefined,
      notes: fields.notes?.trim() || undefined,
      programmeId: fields.programmeId?.trim() || undefined,
      updatedAt: Date.now(),
    };
    if (id) {
      await ctx.db.patch(id, patch);
      await audit(ctx, actor, "policy.update", "policyRecord", id, fields.title);
      return id;
    }
    const newId = await ctx.db.insert("policyRecords", patch);
    await audit(ctx, actor, "policy.create", "policyRecord", newId, fields.title);
    return newId;
  },
});

export const deletePolicyRecord = mutation({
  args: { id: v.id("policyRecords") },
  handler: async (ctx, { id }) => {
    const actor = await requirePermission(ctx, "observatory.manage");
    await ctx.db.delete(id);
    await audit(ctx, actor, "policy.delete", "policyRecord", id);
  },
});

export const setUserRole = mutation({
  args: { userId: v.id("users"), role: v.string() },
  handler: async (ctx, { userId, role }) => {
    const actor = await requirePermission(ctx, "users.manage");
    const allowed = [
      "super_admin",
      "executive_admin",
      "research_director",
      "researcher",
      "editor",
      "events_admin",
      "partnerships_admin",
      "data_admin",
      "fellowship_admin",
      "viewer",
    ];
    if (!allowed.includes(role)) throw new Error("Unknown role.");
    await ctx.db.patch(userId, { role: role as "super_admin" });
    await audit(ctx, actor, "user.role", "user", userId, role);
    return { role };
  },
});

/** Signed upload URL for publication PDFs and institutional images. */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requirePermission(ctx, "publications.manage");
    return await ctx.storage.generateUploadUrl();
  },
});

/** Resolve a stored file to a served URL, then attach it to a publication. */
export const attachPublicationFile = mutation({
  args: { id: v.id("publications"), storageId: v.id("_storage"), name: v.string() },
  handler: async (ctx, { id, storageId, name }) => {
    const actor = await requirePermission(ctx, "publications.manage");
    const url = await ctx.storage.getUrl(storageId);
    if (!url) throw new Error("The uploaded file could not be read.");
    await ctx.db.patch(id, { pdfStorageId: storageId, pdfUrl: url, updatedAt: Date.now() });
    await audit(ctx, actor, "publication.file", "publication", id, name);
    return { url };
  },
});
