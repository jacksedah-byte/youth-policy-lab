import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";
import { SIGNAL_TEMPLATES, TRACKED_RADAR } from "../lib/radar";

/**
 * Policy Radar backend — a simulated live-monitor signal stream.
 *
 * The radar watches five dimensions of youth participation (see
 * src/lib/radar.ts). There is no external realtime API: the monitor emits
 * editorial "signals" derived from the Lab's own records whenever someone is
 * watching — `/radar` calls `seed` once on load and ticks `pulse` on an
 * interval while the page is visible. Rows are shared across users (not
 * per-user), so the stream reads as one global monitoring desk.
 *
 * Copy is resolved server-side from SIGNAL_TEMPLATES so every row is
 * self-contained: the feed renders straight from the table.
 */

const MAX_ROWS = 40; // prune target — the monitor keeps a rolling window
const SEED_COUNT = 14; // back-fill size on first visit
const MIN_GAP_MS = 4_000; // throttle: no two signals closer than this

/** Higher-quality records report more activity — mirrors tier frequencies. */
const TIER_WEIGHT: Record<string, number> = { high: 3, developing: 2, emerging: 1, sparse: 0 };

const KIND_SEVERITY: Record<string, number> = {
  framework: 3,
  representation: 3,
  consultation: 2,
  institutional: 2,
  transparency: 1,
};

function pickCountryId(): string {
  const pool = TRACKED_RADAR.filter((c) => (TIER_WEIGHT[c.tier] ?? 0) > 0);
  const total = pool.reduce((acc, c) => acc + (TIER_WEIGHT[c.tier] ?? 0), 0);
  let roll = Math.random() * total;
  for (const c of pool) {
    roll -= TIER_WEIGHT[c.tier] ?? 0;
    if (roll <= 0) return c.record.id;
  }
  return pool[0].record.id;
}

type Template = (typeof SIGNAL_TEMPLATES)[number];

function pickTemplate(): Template {
  return SIGNAL_TEMPLATES[Math.floor(Math.random() * SIGNAL_TEMPLATES.length)];
}

/** Build a fully-populated signals row from a template + a real record. */
function materialise(at: number) {
  const countryId = pickCountryId();
  const tpl = pickTemplate();
  const record = TRACKED_RADAR.find((c) => c.record.id === countryId)?.record;
  const country = record?.name ?? countryId.toUpperCase();
  const policy = record?.policyName ?? "the national youth framework";

  const fill = (s: string) =>
    s.replace(/\{COUNTRY\}/g, country).replace(/\{POLICY\}/g, policy);

  const delta = Object.entries(tpl.delta)
    .filter(([, step]) => step !== 0)
    .map(([dimension, step]) => ({ dimension, step }));

  return {
    countryId,
    kind: tpl.kind,
    title: fill(tpl.title),
    body: fill(tpl.body),
    source: tpl.source,
    severity: KIND_SEVERITY[tpl.kind] ?? 2,
    delta,
    at,
  };
}

/** Back-fill an initial window on first visit. Idempotent: no-ops if any rows exist. */
export const seed = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("signals").withIndex("by_at").first();
    if (existing) return { seeded: false };

    const now = Date.now();
    let inserted = 0;
    // Spread the back-fill over the past ~50 minutes so the feed has depth.
    for (let i = 0; i < SEED_COUNT; i++) {
      await ctx.db.insert(
        "signals",
        materialise(now - (SEED_COUNT - i) * (3 * 60_000) - Math.floor(Math.random() * 90_000)),
      );
      inserted++;
    }
    return { seeded: true, inserted };
  },
});

/** Advance the monitor by one signal (called on an interval by the radar page). */
export const pulse = mutation({
  args: {},
  handler: async (ctx) => {
    const latest = await ctx.db.query("signals").withIndex("by_at").order("desc").first();
    const now = Date.now();
    if (latest && now - latest.at < MIN_GAP_MS) return { emitted: false, reason: "throttled" };

    await ctx.db.insert("signals", materialise(now));

    // Prune: keep only the newest MAX_ROWS rows.
    const rows = await ctx.db.query("signals").withIndex("by_at").order("desc").collect();
    for (const row of rows.slice(MAX_ROWS)) {
      await ctx.db.delete(row._id);
    }

    return { emitted: true };
  },
});

/**
 * Most recent signals, newest first. Optional countryId and kind filters;
 * country filtering uses the by_country index.
 */
export const list = query({
  args: {
    limit: v.optional(v.number()),
    countryId: v.optional(v.string()),
    kind: v.optional(v.string()),
  },
  handler: async (ctx, { limit, countryId, kind }) => {
    const capped = Math.max(1, Math.min(80, limit ?? 30));
    if (countryId !== undefined && countryId !== "") {
      return await ctx.db
        .query("signals")
        .withIndex("by_country", (q) => q.eq("countryId", countryId))
        .order("desc")
        .take(capped);
    }
    if (kind !== undefined && kind !== "") {
      return await ctx.db
        .query("signals")
        .withIndex("by_at")
        .filter((q) => q.eq(q.field("kind"), kind))
        .order("desc")
        .take(capped);
    }
    return await ctx.db.query("signals").withIndex("by_at").order("desc").take(capped);
  },
});

/** Clear the whole stream (research-preview reset). */
export const clear = internalMutation({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db.query("signals").withIndex("by_at").collect();
    for (const row of rows) {
      await ctx.db.delete(row._id);
    }
    return { cleared: rows.length };
  },
});
