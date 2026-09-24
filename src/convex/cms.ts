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
        Array<{ _id: string; title: string; meta?: string; body?: string; href?: string; order: number }>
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
