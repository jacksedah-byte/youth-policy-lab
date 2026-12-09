import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { isEmailAllowed } from "./auth/allowlist";
import { permissionsForRole } from "./auth/roles";
import { DEFAULT_PACKAGES, EDITION_2027, PROPOSED_SESSIONS, TRACKS } from "./dialoguesSeed";

type Ctx = QueryCtx | MutationCtx;

/* ------------------------------------------------------------------ */
/* Authorisation                                                       */
/* ------------------------------------------------------------------ */

export type Capability =
  | "overview"
  | "registrations"
  | "programme"
  | "speakers"
  | "partnerships"
  | "media"
  | "resources"
  | "comms"
  | "settings";

const ROLE_CAPABILITIES: Record<string, Capability[]> = {
  super_admin: ["overview", "registrations", "programme", "speakers", "partnerships", "media", "resources", "comms", "settings"],
  admin: ["overview", "registrations", "programme", "speakers", "partnerships", "media", "resources", "comms", "settings"],
  executive_admin: ["overview", "registrations", "programme", "speakers", "partnerships", "media", "resources", "comms"],
  events_admin: ["overview", "registrations", "programme", "speakers", "comms", "resources"],
  partnerships_admin: ["overview", "partnerships", "media", "comms"],
  editor: ["overview", "resources", "comms", "media"],
  research_director: ["overview", "programme", "speakers", "resources"],
  researcher: ["overview", "resources"],
  viewer: ["overview"],
};

function capabilitiesFor(role: string | undefined, email: string | null | undefined): Capability[] {
  if (isEmailAllowed(email ?? null)) return Object.values(ROLE_CAPABILITIES).flat();
  return ROLE_CAPABILITIES[role ?? ""] ?? [];
}

export async function requireCapability(ctx: Ctx, capability: Capability) {
  const userId = await getAuthUserId(ctx as never);
  if (userId === null) throw new Error("Sign in with an authorised account.");
  const user = await ctx.db.get(userId);
  const caps = capabilitiesFor(user?.role, user?.email);
  if (!caps.includes(capability) && !caps.includes("settings")) {
    throw new Error("Your account does not have access to this section.");
  }
  return { user: user as Doc<"users">, email: user?.email ?? "unknown" };
}

async function logAudit(
  ctx: MutationCtx,
  actor: { email: string; role?: string },
  action: string,
  entity: string,
  detail?: string,
  entityId?: string,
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

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** My capabilities for this session — drives the admin navigation. */
export const myCapabilities = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { signedIn: false, capabilities: [] as Capability[], email: null };
    const user = await ctx.db.get(userId);
    return {
      signedIn: true,
      capabilities: capabilitiesFor(user?.role, user?.email),
      email: user?.email ?? null,
    };
  },
});

function editionIsLive(edition: Doc<"kpdEditions">) {
  return edition.published;
}

async function resolveEdition(ctx: Ctx, slug?: string): Promise<Doc<"kpdEditions"> | null> {
  if (slug) {
    return await ctx.db
      .query("kpdEditions")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
  }
  const rows = await ctx.db.query("kpdEditions").withIndex("by_published", (q) => q.eq("published", true)).collect();
  const sorted = rows.sort((a, b) => (b.startsAt ?? 0) - (a.startsAt ?? 0));
  if (sorted[0]) return sorted[0];
  const any = await ctx.db.query("kpdEditions").collect();
  return any[0] ?? null;
}

/** Convex does not accept explicit undefined values, so drop empty keys. */
function clean<T extends Record<string, unknown>>(doc: T): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(doc)) {
    if (value !== undefined) out[key] = value;
  }
  return out as T;
}

function slugify(raw: string) {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
  return cleaned || `item-${Date.now().toString(36)}`;
}

function reference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i += 1) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `KPD-${out}`;
}

/* ------------------------------------------------------------------ */
/* Public: edition, themes, programme, speakers                        */
/* ------------------------------------------------------------------ */

export const edition = query({
  args: { slug: v.optional(v.string()) },
  handler: async (ctx, { slug }) => {
    const found = await resolveEdition(ctx, slug);
    if (!found) return null;
    if (!editionIsLive(found)) return null;
    return found;
  },
});

export const editions = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("kpdEditions").collect();
    return rows
      .filter((r) => r.published)
      .sort((a, b) => (b.startsAt ?? 0) - (a.startsAt ?? 0));
  },
});

export const themes = query({
  args: { editionSlug: v.optional(v.string()) },
  handler: async (ctx, { editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return [];
    const rows = await ctx.db
      .query("kpdThemes")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    return rows.filter((r) => r.published).sort((a, b) => a.order - b.order);
  },
});

export const theme = query({
  args: { slug: v.string(), editionSlug: v.optional(v.string()) },
  handler: async (ctx, { slug, editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return null;
    const row = await ctx.db
      .query("kpdThemes")
      .withIndex("by_slug", (q: any) => q.eq("editionId", ed._id).eq("slug", slug))
      .unique();
    if (!row || !row.published) return null;
    return row;
  },
});

export const sessions = query({
  args: { editionSlug: v.optional(v.string()) },
  handler: async (ctx, { editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return [];
    const rows = await ctx.db
      .query("kpdSessions")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    const speakers = await ctx.db
      .query("kpdSpeakers")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    const byId = new Map(speakers.map((s) => [s._id, s]));
    return rows
      .filter((r) => r.published)
      .sort((a, b) => a.order - b.order)
      .map((s) => ({
        ...s,
        moderator: s.moderatorId ? byId.get(s.moderatorId) ?? null : null,
        speakers: s.speakerIds.map((id) => byId.get(id)).filter((x): x is Doc<"kpdSpeakers"> => !!x),
      }));
  },
});

export const speakers = query({
  args: { editionSlug: v.optional(v.string()) },
  handler: async (ctx, { editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return [];
    const rows = await ctx.db
      .query("kpdSpeakers")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    return rows
      .filter((r) => r.published && r.confirmation === "confirmed")
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.name.localeCompare(b.name));
  },
});

export const speaker = query({
  args: { slug: v.string(), editionSlug: v.optional(v.string()) },
  handler: async (ctx, { slug, editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return null;
    const row = await ctx.db
      .query("kpdSpeakers")
      .withIndex("by_slug", (q: any) => q.eq("editionId", ed._id).eq("slug", slug))
      .unique();
    if (!row || !row.published || row.confirmation !== "confirmed") return null;
    return row;
  },
});

export const partners = query({
  args: { editionSlug: v.optional(v.string()) },
  handler: async (ctx, { editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return [];
    const rows = await ctx.db
      .query("kpdPartners")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    return rows.filter((r) => r.published && r.status === "approved").sort((a, b) => a.name.localeCompare(b.name));
  },
});

export const packages = query({
  args: { editionSlug: v.optional(v.string()) },
  handler: async (ctx, { editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return [];
    const rows = await ctx.db
      .query("kpdSponsorshipPackages")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    return rows.filter((r) => r.published).sort((a, b) => a.order - b.order);
  },
});

export const resources = query({
  args: { editionSlug: v.optional(v.string()) },
  handler: async (ctx, { editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return [];
    const rows = await ctx.db
      .query("kpdResources")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    return rows.filter((r) => r.status === "published").sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const articles = query({
  args: { editionSlug: v.optional(v.string()) },
  handler: async (ctx, { editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return [];
    const rows = await ctx.db
      .query("kpdArticles")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    return rows.filter((r) => r.published).sort((a, b) => (b.publishedAt ?? b.updatedAt) - (a.publishedAt ?? a.updatedAt));
  },
});

export const article = query({
  args: { slug: v.string(), editionSlug: v.optional(v.string()) },
  handler: async (ctx, { slug, editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return null;
    const row = await ctx.db
      .query("kpdArticles")
      .withIndex("by_slug", (q: any) => q.eq("editionId", ed._id).eq("slug", slug))
      .unique();
    if (!row || !row.published) return null;
    return row;
  },
});

/** Public counters backed only by real published records. */
export const publicCounts = query({
  args: { editionSlug: v.optional(v.string()) },
  handler: async (ctx, { editionSlug }) => {
    const ed = await resolveEdition(ctx, editionSlug);
    if (!ed) return { tracks: 0, sessions: 0, speakers: 0, partners: 0 };
    const [themes, sessions, speakers, partners] = await Promise.all([
      ctx.db.query("kpdThemes").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect(),
      ctx.db.query("kpdSessions").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect(),
      ctx.db.query("kpdSpeakers").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect(),
      ctx.db.query("kpdPartners").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect(),
    ]);
    return {
      tracks: themes.filter((t) => t.published).length,
      sessions: sessions.filter((s) => s.published).length,
      speakers: speakers.filter((s) => s.published && s.confirmation === "confirmed").length,
      partners: partners.filter((p) => p.published && p.status === "approved").length,
    };
  },
});

/* ------------------------------------------------------------------ */
/* Public: registration, subscription, enquiries                       */
/* ------------------------------------------------------------------ */

export const register = mutation({
  args: {
    editionSlug: v.optional(v.string()),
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
  },
  handler: async (ctx, args) => {
    if (!args.consent) throw new Error("Please accept the privacy notice to register.");
    const email = args.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
    if (args.name.trim().length < 2) throw new Error("Enter your full name.");
    if (args.phone.trim().length < 7) throw new Error("Enter a telephone number with country code.");

    const ed = await resolveEdition(ctx, args.editionSlug);
    if (!ed) throw new Error("Registration is not open yet. Please check back soon.");
    if (!ed.registrationOpen) throw new Error("Registration is currently closed.");

    const existing = await ctx.db
      .query("kpdRegistrations")
      .withIndex("by_email", (q: any) => q.eq("editionId", ed._id).eq("email", email))
      .collect();
    const live = existing.find((r) => r.status !== "cancelled");
    if (live) {
      throw new Error(
        `This email is already registered (reference ${live.reference}). Use the registration lookup to view your status.`,
      );
    }

    const all = await ctx.db
      .query("kpdRegistrations")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    const active = all.filter((r) => r.status === "confirmed" || r.status === "received").length;
    const full = typeof ed.capacity === "number" && active >= ed.capacity;
    const status = full && ed.waitlistEnabled ? "waitlisted" : "received";

    let ref = reference();
    for (let i = 0; i < 5; i += 1) {
      const clash = await ctx.db
        .query("kpdRegistrations")
        .withIndex("by_reference", (q: any) => q.eq("editionId", ed._id).eq("reference", ref))
        .unique();
      if (!clash) break;
      ref = reference();
    }

    await ctx.db.insert("kpdRegistrations", clean({
      editionId: ed._id,
      reference: ref,
      name: args.name.trim(),
      email,
      phone: args.phone.trim(),
      organisation: args.organisation.trim(),
      jobTitle: args.jobTitle.trim(),
      country: args.country.trim(),
      county: args.county?.trim() || undefined,
      category: args.category,
      interests: args.interests,
      accessibility: args.accessibility?.trim() || undefined,
      dietary: args.dietary?.trim() || undefined,
      referral: args.referral?.trim() || undefined,
      consent: true,
      updatesConsent: args.updatesConsent,
      status,
      attendance: "not_checked_in",
      createdAt: Date.now(),
    }));

    if (args.updatesConsent) {
      const sub = await ctx.db
        .query("kpdSubscribers")
        .withIndex("by_email", (q) => q.eq("email", email))
        .unique();
      if (!sub) {
        await ctx.db.insert("kpdSubscribers", clean({
          editionId: ed._id,
          name: args.name.trim(),
          email,
          organisation: args.organisation.trim() || undefined,
          interests: args.interests,
          consent: true,
          source: "registration",
          createdAt: Date.now(),
        }));
      }
    }

    return { reference: ref, status, editionSlug: ed.slug, name: args.name.trim() };
  },
});

export const registrationByReference = query({
  args: { reference: v.string() },
  handler: async (ctx, { reference }) => {
    const needle = reference.trim().toUpperCase();
    if (needle.length < 4) return null;
    const rows = await ctx.db.query("kpdRegistrations").collect();
    const match = rows.find((r) => r.reference.toUpperCase() === needle);
    return match ? publicRegistration(match) : null;
  },
});

function publicRegistration(r: Doc<"kpdRegistrations">) {
  return {
    reference: r.reference,
    name: r.name,
    email: r.email,
    category: r.category,
    status: r.status,
    attendance: r.attendance,
    checkedInAt: r.checkedInAt ?? null,
    organisation: r.organisation,
    interests: r.interests,
    accessibility: r.accessibility ?? null,
    updatesConsent: r.updatesConsent,
    createdAt: r.createdAt,
  };
}

export const subscribe = mutation({
  args: {
    editionSlug: v.optional(v.string()),
    name: v.optional(v.string()),
    email: v.string(),
    organisation: v.optional(v.string()),
    interests: v.array(v.string()),
    consent: v.boolean(),
    source: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.consent) throw new Error("Please confirm consent to receive updates.");
    const email = args.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
    const ed = await resolveEdition(ctx, args.editionSlug);
    const existing = await ctx.db
      .query("kpdSubscribers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, {
        name: args.name?.trim() || existing.name,
        organisation: args.organisation?.trim() || existing.organisation,
        interests: args.interests.length ? args.interests : existing.interests,
        consent: true,
      });
      return { status: "updated" as const };
    }
    await ctx.db.insert("kpdSubscribers", clean({
      editionId: ed?._id,
      name: args.name?.trim() || undefined,
      email,
      organisation: args.organisation?.trim() || undefined,
      interests: args.interests,
      consent: true,
      source: args.source ?? "website",
      createdAt: Date.now(),
    }));
    return { status: "subscribed" as const };
  },
});

export const submitEnquiry = mutation({
  args: {
    editionSlug: v.optional(v.string()),
    name: v.string(),
    email: v.string(),
    organisation: v.optional(v.string()),
    category: v.string(),
    subject: v.string(),
    message: v.string(),
    consent: v.boolean(),
  },
  handler: async (ctx, args) => {
    if (!args.consent) throw new Error("Please confirm consent so we can reply.");
    const email = args.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
    if (args.message.trim().length < 10) throw new Error("Add a little more detail to your message.");
    const ed = await resolveEdition(ctx, args.editionSlug);
    await ctx.db.insert("kpdEnquiries", clean({
      editionId: ed?._id,
      name: args.name.trim(),
      email,
      organisation: args.organisation?.trim() || undefined,
      category: args.category,
      subject: args.subject.trim(),
      message: args.message.trim(),
      consent: true,
      status: "new",
      createdAt: Date.now(),
    }));
    return { received: true };
  },
});

/** Upload target for a supporting document attached to an enquiry. */
export const generateDocumentUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const submitPartnershipEnquiry = mutation({
  args: {
    editionSlug: v.optional(v.string()),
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
  },
  handler: async (ctx, args) => {
    if (!args.consent) throw new Error("Please confirm consent so we can respond.");
    const email = args.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
    const ed = await resolveEdition(ctx, args.editionSlug);
    const fallbackEdition = ed ?? (await ctx.db.query("kpdEditions").first());
    if (!fallbackEdition) throw new Error("The secretariat has not opened the partnership register yet.");
    await ctx.db.insert("kpdPartnershipEnquiries", clean({
      editionId: fallbackEdition._id,
      organisation: args.organisation.trim(),
      contactName: args.contactName.trim(),
      email,
      phone: args.phone.trim(),
      orgType: args.orgType,
      interests: args.interests,
      contribution: args.contribution?.trim() || undefined,
      areas: args.areas.trim(),
      message: args.message.trim(),
      attachmentName: args.attachmentName,
      attachmentId: args.attachmentId,
      consent: true,
      status: "new",
      createdAt: Date.now(),
    }));
    return { received: true };
  },
});

export const submitMediaApplication = mutation({
  args: {
    editionSlug: v.optional(v.string()),
    name: v.string(),
    outlet: v.string(),
    position: v.string(),
    email: v.string(),
    phone: v.string(),
    mediaCategory: v.string(),
    requirements: v.optional(v.string()),
    credentialsName: v.optional(v.string()),
    consent: v.boolean(),
  },
  handler: async (ctx, args) => {
    if (!args.consent) throw new Error("Please confirm consent so we can process the application.");
    const email = args.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
    const ed = await resolveEdition(ctx, args.editionSlug);
    const fallback = ed ?? (await ctx.db.query("kpdEditions").first());
    if (!fallback) throw new Error("Media accreditation is not open yet.");
    await ctx.db.insert("kpdMediaApplications", clean({
      editionId: fallback._id,
      name: args.name.trim(),
      outlet: args.outlet.trim(),
      position: args.position.trim(),
      email,
      phone: args.phone.trim(),
      mediaCategory: args.mediaCategory,
      requirements: args.requirements?.trim() || undefined,
      credentialsName: args.credentialsName?.trim() || undefined,
      consent: true,
      status: "new",
      createdAt: Date.now(),
    }));
    return { received: true };
  },
});

/* ------------------------------------------------------------------ */
/* Administration                                                      */
/* ------------------------------------------------------------------ */

export const adminOverview = query({
  args: {},
  handler: async (ctx) => {
    await requireCapability(ctx, "overview");
    const ed = await resolveEdition(ctx);
    const [regs, speakers, sessions, partners, enquiries, media, subs, resources, articles] = await Promise.all([
      ed ? ctx.db.query("kpdRegistrations").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect() : [],
      ed ? ctx.db.query("kpdSpeakers").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect() : [],
      ed ? ctx.db.query("kpdSessions").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect() : [],
      ed ? ctx.db.query("kpdPartners").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect() : [],
      ctx.db.query("kpdPartnershipEnquiries").collect(),
      ctx.db.query("kpdMediaApplications").collect(),
      ctx.db.query("kpdSubscribers").collect(),
      ed ? ctx.db.query("kpdResources").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect() : [],
      ed ? ctx.db.query("kpdArticles").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect() : [],
    ]);
    const byCategory: Record<string, number> = {};
    for (const r of regs) byCategory[r.category] = (byCategory[r.category] ?? 0) + 1;
    return {
      edition: ed,
      registrations: {
        total: regs.length,
        confirmed: regs.filter((r) => r.status === "confirmed").length,
        received: regs.filter((r) => r.status === "received").length,
        waitlisted: regs.filter((r) => r.status === "waitlisted").length,
        cancelled: regs.filter((r) => r.status === "cancelled").length,
        checkedIn: regs.filter((r) => r.attendance === "checked_in").length,
        byCategory,
      },
      speakers: {
        total: speakers.length,
        confirmed: speakers.filter((s) => s.confirmation === "confirmed").length,
        published: speakers.filter((s) => s.published).length,
      },
      sessions: { total: sessions.length, published: sessions.filter((s) => s.published).length },
      partnershipEnquiries: {
        total: enquiries.length,
        new: enquiries.filter((e) => e.status === "new").length,
        agreed: enquiries.filter((e) => e.status === "agreed").length,
      },
      partners: { total: partners.length, approved: partners.filter((p) => p.status === "approved" && p.published).length },
      media: { total: media.length, pending: media.filter((m) => m.status === "new").length },
      subscribers: subs.filter((s) => s.consent).length,
      resources: { total: resources.length, published: resources.filter((r) => r.status === "published").length },
      articles: { total: articles.length, published: articles.filter((a) => a.published).length },
    };
  },
});

export const adminRegistrations = query({
  args: {
    search: v.optional(v.string()),
    status: v.optional(v.string()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, { search, status, category }) => {
    await requireCapability(ctx, "registrations");
    const ed = await resolveEdition(ctx);
    if (!ed) return [];
    const rows = await ctx.db
      .query("kpdRegistrations")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    const needle = (search ?? "").trim().toLowerCase();
    return rows
      .filter((r) => (status ? r.status === status : true))
      .filter((r) => (category ? r.category === category : true))
      .filter((r) =>
        needle
          ? [r.name, r.email, r.organisation, r.reference, r.country].some((v) => v.toLowerCase().includes(needle))
          : true,
      )
      .sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const adminUpdateRegistration = mutation({
  args: {
    id: v.id("kpdRegistrations"),
    status: v.optional(v.string()),
    attendance: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "registrations");
    const row = await ctx.db.get(args.id);
    if (!row) throw new Error("Registration not found.");
    const patch: {
      status?: string;
      attendance?: string;
      checkedInAt?: number;
      notes?: string;
    } = {};
    if (args.status) patch.status = args.status;
    if (args.attendance) {
      patch.attendance = args.attendance;
      if (args.attendance === "checked_in") patch.checkedInAt = Date.now();
    }
    if (args.notes !== undefined) patch.notes = args.notes;
    await ctx.db.patch(args.id, patch);
    await logAudit(ctx, actor, "registration.update", "kpdRegistrations", Object.keys(patch).join(", "), args.id);
    return { updated: true };
  },
});

export const adminSaveSession = mutation({
  args: {
    id: v.optional(v.id("kpdSessions")),
    title: v.string(),
    description: v.string(),
    format: v.string(),
    themeSlug: v.optional(v.string()),
    dayLabel: v.optional(v.string()),
    startTime: v.optional(v.string()),
    endTime: v.optional(v.string()),
    room: v.optional(v.string()),
    objectives: v.array(v.string()),
    policyQuestions: v.array(v.string()),
    status: v.string(),
    order: v.number(),
    published: v.boolean(),
    speakerIds: v.array(v.id("kpdSpeakers")),
    moderatorId: v.optional(v.id("kpdSpeakers")),
    slug: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "programme");
    const ed = await resolveEdition(ctx);
    if (!ed) throw new Error("Create the event edition first.");
    const { id, slug, ...rest } = args;
    const fields = clean({
      ...rest,
      editionId: ed._id,
      slug: slugify(slug || rest.title),
      updated: true,
      materials: [] as { label: string; url: string }[],
      updatedAt: Date.now(),
    });
    if (id) {
      await ctx.db.patch(id, fields);
      await logAudit(ctx, actor, "session.update", "kpdSessions", rest.title, id);
      return { id };
    }
    const newId = await ctx.db.insert("kpdSessions", fields);
    await logAudit(ctx, actor, "session.create", "kpdSessions", rest.title, newId);
    return { id: newId };
  },
});

export const adminDeleteSession = mutation({
  args: { id: v.id("kpdSessions") },
  handler: async (ctx, { id }) => {
    const actor = await requireCapability(ctx, "programme");
    const row = await ctx.db.get(id);
    await ctx.db.delete(id);
    await logAudit(ctx, actor, "session.delete", "kpdSessions", row?.title, id);
  },
});

export const adminSaveSpeaker = mutation({
  args: {
    id: v.optional(v.id("kpdSpeakers")),
    name: v.string(),
    designation: v.string(),
    organisation: v.string(),
    category: v.string(),
    bio: v.string(),
    background: v.optional(v.string()),
    interests: v.array(v.string()),
    publications: v.array(v.string()),
    photoUrl: v.optional(v.string()),
    links: v.array(v.object({ label: v.string(), url: v.string() })),
    sessionSlugs: v.array(v.string()),
    themeSlugs: v.array(v.string()),
    confirmation: v.string(),
    featured: v.boolean(),
    published: v.boolean(),
    mediaNotes: v.optional(v.string()),
    slug: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "speakers");
    const ed = await resolveEdition(ctx);
    if (!ed) throw new Error("Create the event edition first.");
    const { id, slug, ...rest } = args;
    const fields = clean({
      ...rest,
      editionId: ed._id,
      slug: slugify(slug || rest.name),
      updatedAt: Date.now(),
    });
    if (id) {
      await ctx.db.patch(id, fields);
      await logAudit(ctx, actor, "speaker.update", "kpdSpeakers", rest.name, id);
      return { id };
    }
    const newId = await ctx.db.insert("kpdSpeakers", fields);
    await logAudit(ctx, actor, "speaker.create", "kpdSpeakers", rest.name, newId);
    return { id: newId };
  },
});

export const adminDeleteSpeaker = mutation({
  args: { id: v.id("kpdSpeakers") },
  handler: async (ctx, { id }) => {
    const actor = await requireCapability(ctx, "speakers");
    const row = await ctx.db.get(id);
    await ctx.db.delete(id);
    await logAudit(ctx, actor, "speaker.delete", "kpdSpeakers", row?.name, id);
  },
});

export const adminSaveTheme = mutation({
  args: {
    id: v.optional(v.id("kpdThemes")),
    slug: v.string(),
    track: v.number(),
    title: v.string(),
    shortTitle: v.string(),
    summary: v.string(),
    context: v.optional(v.string()),
    guidingQuestion: v.string(),
    topics: v.array(v.string()),
    questions: v.array(v.string()),
    order: v.number(),
    published: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "programme");
    const ed = await resolveEdition(ctx);
    if (!ed) throw new Error("Create the event edition first.");
    const { id, ...rest } = args;
    const fields = clean({ ...rest, slug: slugify(rest.slug), editionId: ed._id, updatedAt: Date.now() });
    if (id) {
      await ctx.db.patch(id, fields);
      await logAudit(ctx, actor, "theme.update", "kpdThemes", rest.title, id);
      return { id };
    }
    const newId = await ctx.db.insert("kpdThemes", fields);
    return { id: newId };
  },
});

export const adminPartners = query({
  args: {},
  handler: async (ctx) => {
    await requireCapability(ctx, "partnerships");
    const ed = await resolveEdition(ctx);
    if (!ed) return [];
    const rows = await ctx.db.query("kpdPartners").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect();
    return rows.sort((a, b) => a.name.localeCompare(b.name));
  },
});

export const adminSavePartner = mutation({
  args: {
    id: v.optional(v.id("kpdPartners")),
    name: v.string(),
    category: v.string(),
    logoUrl: v.optional(v.string()),
    url: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.string(),
    benefits: v.array(v.string()),
    contactEmail: v.optional(v.string()),
    published: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "partnerships");
    const ed = await resolveEdition(ctx);
    if (!ed) throw new Error("Create the event edition first.");
    const { id, ...rest } = args;
    const fields = clean({ ...rest, editionId: ed._id, updatedAt: Date.now() });
    if (id) {
      await ctx.db.patch(id, fields);
      await logAudit(ctx, actor, "partner.update", "kpdPartners", rest.name, id);
      return { id };
    }
    const newId = await ctx.db.insert("kpdPartners", fields);
    await logAudit(ctx, actor, "partner.create", "kpdPartners", rest.name, newId);
    return { id: newId };
  },
});

export const adminDeletePartner = mutation({
  args: { id: v.id("kpdPartners") },
  handler: async (ctx, { id }) => {
    const actor = await requireCapability(ctx, "partnerships");
    await ctx.db.delete(id);
    await logAudit(ctx, actor, "partner.delete", "kpdPartners", undefined, id);
  },
});

export const adminEnquiries = query({
  args: {},
  handler: async (ctx) => {
    await requireCapability(ctx, "partnerships");
    return (await ctx.db.query("kpdPartnershipEnquiries").collect()).sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const adminUpdateEnquiry = mutation({
  args: {
    id: v.id("kpdPartnershipEnquiries"),
    status: v.optional(v.string()),
    owner: v.optional(v.string()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "partnerships");
    const { id, ...patch } = args;
    await ctx.db.patch(id, clean(patch));
    await logAudit(ctx, actor, "partnership-enquiry.update", "kpdPartnershipEnquiries", JSON.stringify(patch), id);
    return { updated: true };
  },
});

export const adminPackages = query({
  args: {},
  handler: async (ctx) => {
    await requireCapability(ctx, "partnerships");
    const ed = await resolveEdition(ctx);
    if (!ed) return [];
    const rows = await ctx.db
      .query("kpdSponsorshipPackages")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    return rows.sort((a, b) => a.order - b.order);
  },
});

export const adminSavePackage = mutation({
  args: {
    id: v.optional(v.id("kpdSponsorshipPackages")),
    name: v.string(),
    amountLabel: v.optional(v.string()),
    benefits: v.array(v.string()),
    speaking: v.boolean(),
    exhibition: v.boolean(),
    invitations: v.optional(v.number()),
    availability: v.string(),
    order: v.number(),
    published: v.boolean(),
  },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "partnerships");
    const ed = await resolveEdition(ctx);
    if (!ed) throw new Error("Create the event edition first.");
    const { id, ...rest } = args;
    const fields = clean({ ...rest, editionId: ed._id, updatedAt: Date.now() });
    if (id) {
      await ctx.db.patch(id, fields);
      await logAudit(ctx, actor, "package.update", "kpdSponsorshipPackages", rest.name, id);
      return { id };
    }
    const newId = await ctx.db.insert("kpdSponsorshipPackages", fields);
    return { id: newId };
  },
});

export const adminMedia = query({
  args: {},
  handler: async (ctx) => {
    await requireCapability(ctx, "media");
    return (await ctx.db.query("kpdMediaApplications").collect()).sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const adminUpdateMedia = mutation({
  args: { id: v.id("kpdMediaApplications"), status: v.string(), notes: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "media");
    await ctx.db.patch(args.id, clean({ status: args.status, notes: args.notes }));
    await logAudit(ctx, actor, "media.update", "kpdMediaApplications", args.status, args.id);
    return { updated: true };
  },
});

export const adminResources = query({
  args: {},
  handler: async (ctx) => {
    await requireCapability(ctx, "resources");
    const ed = await resolveEdition(ctx);
    if (!ed) return [];
    const rows = await ctx.db
      .query("kpdResources")
      .withIndex("by_edition", (q) => q.eq("editionId", ed._id))
      .collect();
    return rows.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const adminSaveResource = mutation({
  args: {
    id: v.optional(v.id("kpdResources")),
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
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "resources");
    const ed = await resolveEdition(ctx);
    if (!ed) throw new Error("Create the event edition first.");
    const { id, ...rest } = args;
    const fields = clean({
      ...rest,
      editionId: ed._id,
      slug: slugify(rest.title),
      downloads: 0,
      updatedAt: Date.now(),
    });
    if (id) {
      const current = await ctx.db.get(id);
      await ctx.db.patch(id, { ...fields, downloads: current?.downloads ?? 0 });
      await logAudit(ctx, actor, "resource.update", "kpdResources", rest.title, id);
      return { id };
    }
    const newId = await ctx.db.insert("kpdResources", fields);
    await logAudit(ctx, actor, "resource.create", "kpdResources", rest.title, newId);
    return { id: newId };
  },
});

export const adminDeleteResource = mutation({
  args: { id: v.id("kpdResources") },
  handler: async (ctx, { id }) => {
    const actor = await requireCapability(ctx, "resources");
    await ctx.db.delete(id);
    await logAudit(ctx, actor, "resource.delete", "kpdResources", undefined, id);
  },
});

export const adminArticles = query({
  args: {},
  handler: async (ctx) => {
    await requireCapability(ctx, "comms");
    const ed = await resolveEdition(ctx);
    if (!ed) return [];
    const rows = await ctx.db.query("kpdArticles").withIndex("by_edition", (q) => q.eq("editionId", ed._id)).collect();
    return rows.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

export const adminSaveArticle = mutation({
  args: {
    id: v.optional(v.id("kpdArticles")),
    title: v.string(),
    subtitle: v.optional(v.string()),
    author: v.string(),
    category: v.string(),
    body: v.string(),
    imageUrl: v.optional(v.string()),
    themeSlug: v.optional(v.string()),
    published: v.boolean(),
    slug: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "comms");
    const ed = await resolveEdition(ctx);
    if (!ed) throw new Error("Create the event edition first.");
    const { id, slug, ...rest } = args;
    const fields = clean({
      ...rest,
      editionId: ed._id,
      slug: slugify(slug || rest.title),
      publishedAt: rest.published ? Date.now() : undefined,
      updatedAt: Date.now(),
    });
    if (id) {
      await ctx.db.patch(id, fields);
      await logAudit(ctx, actor, "article.update", "kpdArticles", rest.title, id);
      return { id };
    }
    const newId = await ctx.db.insert("kpdArticles", fields);
    return { id: newId };
  },
});

export const adminDeleteArticle = mutation({
  args: { id: v.id("kpdArticles") },
  handler: async (ctx, { id }) => {
    const actor = await requireCapability(ctx, "comms");
    await ctx.db.delete(id);
    await logAudit(ctx, actor, "article.delete", "kpdArticles", undefined, id);
  },
});

export const adminSubscribers = query({
  args: {},
  handler: async (ctx) => {
    await requireCapability(ctx, "comms");
    return (await ctx.db.query("kpdSubscribers").collect())
      .filter((s) => s.consent)
      .sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const adminEnquiriesList = query({
  args: {},
  handler: async (ctx) => {
    await requireCapability(ctx, "comms");
    return (await ctx.db.query("kpdEnquiries").collect()).sort((a, b) => b.createdAt - a.createdAt);
  },
});

export const adminUpdateContactEnquiry = mutation({
  args: { id: v.id("kpdEnquiries"), status: v.string() },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "comms");
    await ctx.db.patch(args.id, { status: args.status });
    await logAudit(ctx, actor, "enquiry.update", "kpdEnquiries", args.status, args.id);
    return { updated: true };
  },
});

export const adminAudit = query({
  args: {},
  handler: async (ctx) => {
    await requireCapability(ctx, "overview");
    return await ctx.db.query("auditLog").withIndex("by_at").order("desc").take(100);
  },
});

export const adminSaveEdition = mutation({
  args: {
    id: v.optional(v.id("kpdEditions")),
    slug: v.string(),
    title: v.string(),
    editionLabel: v.string(),
    theme: v.string(),
    tagline: v.string(),
    summary: v.string(),
    status: v.string(),
    dateLabel: v.optional(v.string()),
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
  },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "settings");
    const { id, ...rest } = args;
    const existing = await ctx.db
      .query("kpdEditions")
      .withIndex("by_slug", (q) => q.eq("slug", rest.slug))
      .unique();
    if (existing && existing._id !== id) throw new Error("That edition slug is already used.");
    const fields = clean({ ...rest, organiser: EDITION_2027.organiser, updatedAt: Date.now() });
    if (id) {
      await ctx.db.patch(id, fields);
      await logAudit(ctx, actor, "edition.update", "kpdEditions", rest.title, id);
      return { id };
    }
    const newId = await ctx.db.insert("kpdEditions", fields);
    await logAudit(ctx, actor, "edition.create", "kpdEditions", rest.title, newId);
    return { id: newId };
  },
});

/** Load the reviewed 2027 starter structure: edition, six tracks, proposed sessions, packages. */
export const adminSeedEdition = mutation({
  args: {},
  handler: async (ctx) => {
    const actor = await requireCapability(ctx, "settings");
    let ed = await ctx.db
      .query("kpdEditions")
      .withIndex("by_slug", (q) => q.eq("slug", EDITION_2027.slug))
      .unique();
    if (!ed) {
      const id = await ctx.db.insert("kpdEditions", clean({
        ...EDITION_2027,
        startsAt: undefined,
        endsAt: undefined,
        venue: undefined,
        capacity: undefined,
        programmePublished: false,
        published: true,
        updatedAt: Date.now(),
      }));
      ed = (await ctx.db.get(id))!;
    }
    let themeCount = 0;
    for (const track of TRACKS) {
      const existing = await ctx.db
        .query("kpdThemes")
        .withIndex("by_slug", (q: any) => q.eq("editionId", ed!._id).eq("slug", track.slug))
        .unique();
      if (existing) continue;
      await ctx.db.insert("kpdThemes", clean({
        editionId: ed._id,
        slug: track.slug,
        track: track.track,
        title: track.title,
        shortTitle: track.shortTitle,
        summary: track.summary,
        context: track.context,
        guidingQuestion: track.guidingQuestion,
        topics: track.topics,
        questions: track.questions,
        order: track.track,
        published: true,
        updatedAt: Date.now(),
      }));
      themeCount += 1;
    }
    let sessionCount = 0;
    for (const [index, session] of PROPOSED_SESSIONS.entries()) {
      const existing = await ctx.db
        .query("kpdSessions")
        .withIndex("by_slug", (q: any) => q.eq("editionId", ed!._id).eq("slug", session.slug))
        .unique();
      if (existing) continue;
      await ctx.db.insert("kpdSessions", clean({
        editionId: ed._id,
        slug: session.slug,
        title: session.title,
        description: session.description,
        format: session.format,
        themeSlug: session.themeSlug,
        objectives: session.objectives,
        policyQuestions: session.policyQuestions,
        speakerIds: [],
        materials: [],
        status: "provisional",
        updated: false,
        order: index + 1,
        published: false,
        updatedAt: Date.now(),
      }));
      sessionCount += 1;
    }
    const existingPackages = await ctx.db
      .query("kpdSponsorshipPackages")
      .withIndex("by_edition", (q) => q.eq("editionId", ed!._id))
      .collect();
    if (existingPackages.length === 0) {
      for (const pack of DEFAULT_PACKAGES) {
        await ctx.db.insert("kpdSponsorshipPackages", {
          editionId: ed._id,
          name: pack.name,
          benefits: pack.benefits,
          speaking: pack.speaking,
          exhibition: pack.exhibition,
          invitations: pack.invitations,
          availability: "open",
          order: pack.order,
          published: false,
          updatedAt: Date.now(),
        });
      }
    }
    await logAudit(
      ctx,
      actor,
      "edition.seed",
      "kpdEditions",
      `${themeCount} tracks, ${sessionCount} proposed sessions added`,
      ed._id,
    );
    return { editionId: ed._id, themes: themeCount, sessions: sessionCount };
  },
});

/**
 * Copy an edition's structure (tracks, sessions, packages) into a new edition.
 * Participant records, enquiries and media applications are never copied.
 */
export const adminDuplicateEdition = mutation({
  args: { sourceSlug: v.string(), newSlug: v.string(), title: v.string(), theme: v.string(), editionLabel: v.string() },
  handler: async (ctx, args) => {
    const actor = await requireCapability(ctx, "settings");
    const source = await ctx.db
      .query("kpdEditions")
      .withIndex("by_slug", (q) => q.eq("slug", args.sourceSlug))
      .unique();
    if (!source) throw new Error("Source edition not found.");
    const clash = await ctx.db
      .query("kpdEditions")
      .withIndex("by_slug", (q) => q.eq("slug", args.newSlug))
      .unique();
    if (clash) throw new Error("That edition slug already exists.");
    const newId = await ctx.db.insert("kpdEditions", clean({
      ...source,
      _id: undefined as never,
      _creationTime: undefined as never,
      slug: args.newSlug,
      title: args.title,
      theme: args.theme,
      editionLabel: args.editionLabel,
      status: "proposed",
      startsAt: undefined,
      endsAt: undefined,
      dateLabel: "To be confirmed",
      venue: undefined,
      registrationOpen: false,
      programmePublished: false,
      published: false,
      updatedAt: Date.now(),
    } as never) as never);
    const themes = await ctx.db.query("kpdThemes").withIndex("by_edition", (q) => q.eq("editionId", source._id)).collect();
    for (const t of themes) {
      const { _id, _creationTime, editionId, ...rest } = t;
      await ctx.db.insert("kpdThemes", { ...rest, editionId: newId, published: false, updatedAt: Date.now() });
    }
    const sessions = await ctx.db.query("kpdSessions").withIndex("by_edition", (q) => q.eq("editionId", source._id)).collect();
    for (const s of sessions) {
      const { _id, _creationTime, editionId, ...rest } = s;
      await ctx.db.insert("kpdSessions", {
        ...rest,
        editionId: newId,
        speakerIds: [],
        moderatorId: undefined,
        published: false,
        updatedAt: Date.now(),
      });
    }
    await logAudit(ctx, actor, "edition.duplicate", "kpdEditions", `from ${args.sourceSlug}`, newId);
    return { editionId: newId };
  },
});

/* ------------------------------------------------------------------ */
/* Email delivery support (called from the node action)                */
/* ------------------------------------------------------------------ */

export const registrationForEmail = internalQuery({
  args: { reference: v.string() },
  handler: async (ctx, { reference }) => {
    const rows = await ctx.db.query("kpdRegistrations").collect();
    const reg = rows.find((r) => r.reference === reference.trim().toUpperCase());
    if (!reg) return null;
    const edition = await ctx.db.get(reg.editionId);
    return { registration: reg, edition };
  },
});

export const recordNotification = internalMutation({
  args: {
    editionId: v.optional(v.id("kpdEditions")),
    kind: v.string(),
    recipient: v.string(),
    subject: v.string(),
    status: v.string(),
    detail: v.optional(v.string()),
    registrationId: v.optional(v.id("kpdRegistrations")),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("kpdNotifications", { ...args, createdAt: Date.now() });
    if (args.registrationId && args.status === "sent") {
      await ctx.db.patch(args.registrationId, { emailSentAt: Date.now() });
    }
  },
});
