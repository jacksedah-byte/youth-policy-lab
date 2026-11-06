import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { isEmailAllowed } from "./auth/allowlist";

/** Throws unless the signed-in user's email is on the hardcoded allowlist. */
async function requireAdmin(ctx: { auth: unknown; db: unknown }) {
  const userId = await getAuthUserId(ctx as never);
  if (userId === null) throw new Error("Sign in required.");
  const user = await (ctx as never as { db: { get: (id: string) => Promise<{ email?: string } | null> } }).db.get(
    userId,
  );
  if (!isEmailAllowed(user?.email)) {
    throw new Error("This studio is restricted to authorised Lab accounts.");
  }
  return userId;
}

/** All content overrides, keyed "section.key". Public — the site reads it. */
export const snapshot = query({
  args: {},
  handler: async (ctx) => {
    const [content, theme, entries] = await Promise.all([
      ctx.db.query("cmsContent").collect(),
      ctx.db.query("cmsTheme").collect(),
      ctx.db.query("cmsEntries").collect(),
    ]);
    const contentMap: Record<string, string> = {};
    for (const row of content) contentMap[row.key] = row.value;
    const entriesByCollection: Record<string, unknown[]> = {};
    for (const e of entries.sort((a, b) => a.order - b.order || a._creationTime - b._creationTime)) {
      (entriesByCollection[e.collection] ??= []).push(e);
    }
    return {
      content: contentMap,
      theme: theme[0] ?? null,
      entries: entriesByCollection as Record<
        string,
        Array<{
          _id: string;
          title: string;
          kind?: string;
          meta?: string;
          body?: string;
          href?: string;
          order: number;
        }>
      >,
    };
  },
});

/** Save a batch of content overrides in one transaction. */
export const saveContent = mutation({
  args: { updates: v.array(v.object({ key: v.string(), value: v.string() })) },
  handler: async (ctx, { updates }) => {
    await requireAdmin(ctx);
    const now = Date.now();
    for (const { key, value } of updates) {
      const existing = await ctx.db
        .query("cmsContent")
        .withIndex("by_key", (q) => q.eq("key", key))
        .unique();
      if (existing) {
        await ctx.db.patch(existing._id, { value, updatedAt: now });
      } else {
        await ctx.db.insert("cmsContent", { key, value, updatedAt: now });
      }
    }
    return { saved: updates.length };
  },
});

/** Upsert the theme token row (accent + mode). */
export const saveTheme = mutation({
  args: { accent: v.string(), mode: v.union(v.literal("inherit"), v.literal("dark"), v.literal("light")) },
  handler: async (ctx, { accent, mode }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db.query("cmsTheme").first();
    const patch = { accent, mode, updatedAt: Date.now() };
    if (existing) await ctx.db.patch(existing._id, patch);
    else await ctx.db.insert("cmsTheme", patch);
    return patch;
  },
});

/** Create or update an ordered entry (papers / rungs). */
export const saveEntry = mutation({
  args: {
    id: v.optional(v.id("cmsEntries")),
    collection: v.string(),
    title: v.string(),
    kind: v.optional(v.string()),
    meta: v.optional(v.string()),
    body: v.optional(v.string()),
    href: v.optional(v.string()),
    order: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { id, ...fields } = args;
    if (id) {
      await ctx.db.patch(id, fields);
      return id;
    }
    return await ctx.db.insert("cmsEntries", fields);
  },
});

export const deleteEntry = mutation({
  args: { id: v.id("cmsEntries") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    await ctx.db.delete(id);
  },
});

/* ------------------------------------------------------------------ */
/* Media library — real file uploads via Convex storage                 */
/* ------------------------------------------------------------------ */

/** Signed, short-lived URL the browser POSTs a file to. */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

/** Register an uploaded file in the media library and return its public URL. */
export const saveFile = mutation({
  args: {
    storageId: v.id("_storage"),
    name: v.string(),
    contentType: v.string(),
    size: v.number(),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const url = (await ctx.storage.getUrl(args.storageId)) ?? undefined;
    const id = await ctx.db.insert("cmsFiles", {
      name: args.name,
      storageId: args.storageId,
      contentType: args.contentType,
      size: args.size,
      url,
      uploadedAt: Date.now(),
    });
    return { id, url: url ?? "" };
  },
});

/** Everything uploaded so far, newest first. Studio-only. */
export const files = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const rows = await ctx.db.query("cmsFiles").withIndex("by_uploaded").order("desc").collect();
    return rows.map((r) => ({ ...r, url: r.url ?? "" }));
  },
});

/** Remove a file from the library and from storage. */
export const deleteFile = mutation({
  args: { id: v.id("cmsFiles") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    const row = await ctx.db.get(id);
    if (!row) return;
    try {
      await ctx.storage.delete(row.storageId);
    } catch {
      // Already gone from storage — the row still needs removing.
    }
    await ctx.db.delete(id);
  },
});

/* ------------------------------------------------------------------ */
/* Pages — full pages built from sections, stored in the database       */
/* ------------------------------------------------------------------ */

const sectionValidator = v.object({
  id: v.string(),
  type: v.string(), // "text" | "image" | "split" | "quote" | "list"
  eyebrow: v.optional(v.string()),
  heading: v.optional(v.string()),
  body: v.optional(v.string()),
  imageUrl: v.optional(v.string()),
  items: v.optional(v.array(v.string())),
});

/** Lowercase, dash-separated, safe as a URL segment. */
function normaliseSlug(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
  return cleaned || `page-${Date.now().toString(36)}`;
}

/** Published pages, in menu order. Drives the header tabs and /p/:slug. */
export const pages = query({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("cmsPages").withIndex("by_order").collect();
    return rows.filter((r) => r.published);
  },
});

/** Every page, drafts included. Studio-only. */
export const allPages = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.db.query("cmsPages").withIndex("by_order").collect();
  },
});

/** One page by slug. Drafts resolve only for studio admins (preview). */
export const pageBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const page = await ctx.db
      .query("cmsPages")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (!page) return null;
    if (page.published) return page;
    try {
      await requireAdmin(ctx);
      return page;
    } catch {
      return null;
    }
  },
});

/** Create or update a page (plus its sections) in the database. */
export const savePage = mutation({
  args: {
    id: v.optional(v.id("cmsPages")),
    slug: v.string(),
    title: v.string(),
    navLabel: v.optional(v.string()),
    eyebrow: v.optional(v.string()),
    lede: v.optional(v.string()),
    group: v.string(), // "main" | "resources" | "hidden"
    order: v.number(),
    published: v.boolean(),
    sections: v.array(sectionValidator),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const { id, ...rest } = args;
    const slug = normaliseSlug(rest.slug || rest.title);
    const existing = await ctx.db
      .query("cmsPages")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing && existing._id !== id) {
      throw new Error(`The slug “${slug}” is already used by another page.`);
    }
    const fields = { ...rest, slug, updatedAt: Date.now() };
    if (id) {
      await ctx.db.patch(id, fields);
      return { id, slug };
    }
    const newId = await ctx.db.insert("cmsPages", fields);
    return { id: newId, slug };
  },
});

export const deletePage = mutation({
  args: { id: v.id("cmsPages") },
  handler: async (ctx, { id }) => {
    await requireAdmin(ctx);
    await ctx.db.delete(id);
  },
});

/** Revert one content key to its in-code default. */
export const resetKey = mutation({
  args: { key: v.string() },
  handler: async (ctx, { key }) => {
    await requireAdmin(ctx);
    const existing = await ctx.db
      .query("cmsContent")
      .withIndex("by_key", (q) => q.eq("key", key))
      .unique();
    if (existing) await ctx.db.delete(existing._id);
  },
});

/** Clear every override + entries, restoring the in-code defaults. */
export const resetAll = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    for (const row of await ctx.db.query("cmsContent").collect()) await ctx.db.delete(row._id);
    for (const row of await ctx.db.query("cmsEntries").collect()) await ctx.db.delete(row._id);
    for (const row of await ctx.db.query("cmsTheme").collect()) await ctx.db.delete(row._id);
  },
});

/** Seed defaults on first sign-in so the studio lists every editable field. */
export const seedDefaults = internalMutation({
  args: { defaults: v.record(v.string(), v.string()) },
  handler: async (ctx, { defaults }) => {
    const now = Date.now();
    for (const [key, value] of Object.entries(defaults)) {
      const existing = await ctx.db
        .query("cmsContent")
        .withIndex("by_key", (q) => q.eq("key", key))
        .unique();
      if (!existing) await ctx.db.insert("cmsContent", { key, value, updatedAt: now });
    }
  },
});
