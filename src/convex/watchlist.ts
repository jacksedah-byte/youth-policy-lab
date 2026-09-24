import { getAuthUserId } from "@convex-dev/auth/server";
import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

/**
 * Watchlist — the signed-in user's followed countries.
 *
 * One row per user/country pair. Country ids are the lowercase ISO-2 codes
 * used across the observatory (`src/lib/mapData.ts`).
 */

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    return await ctx.db
      .query("watchlist")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const add = mutation({
  args: { countryId: v.string() },
  handler: async (ctx, { countryId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Sign in to track countries.");

    const existing = await ctx.db
      .query("watchlist")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("countryId"), countryId))
      .first();
    if (existing) return; // already tracked — idempotent

    await ctx.db.insert("watchlist", { userId, countryId });
  },
});

export const remove = mutation({
  args: { countryId: v.string() },
  handler: async (ctx, { countryId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Sign in to track countries.");

    const existing = await ctx.db
      .query("watchlist")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("countryId"), countryId))
      .first();
    if (!existing) return;

    await ctx.db.delete(existing._id);
  },
});
