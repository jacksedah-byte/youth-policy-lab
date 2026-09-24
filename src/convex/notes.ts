import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Field notes — user annotations attached to country records.
 *
 * One row per user/country/field note. Notes are private to their author;
 * the query filters by the signed-in user.
 */

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    return await ctx.db
      .query("notes")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});

export const add = mutation({
  args: {
    countryId: v.string(),
    body: v.string(),
  },
  handler: async (ctx, { countryId, body }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Sign in to save notes.");
    const trimmed = body.trim();
    if (!trimmed) throw new Error("Note cannot be empty.");
    if (trimmed.length > 2000) throw new Error("Note too long (2000 char max).");

    return await ctx.db.insert("notes", {
      userId,
      countryId,
      body: trimmed,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { noteId: v.id("notes") },
  handler: async (ctx, { noteId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Sign in to manage notes.");

    const note = await ctx.db.get(noteId);
    if (!note) return;
    if (note.userId !== userId) throw new Error("Not your note.");

    await ctx.db.delete(noteId);
  },
});
