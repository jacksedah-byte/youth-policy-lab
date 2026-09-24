import { useQuery } from "convex/react";
import { useEffect, useMemo } from "react";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { ALLOWED_EMAILS } from "@/convex/auth/allowlist";

/* ------------------------------------------------------------------ */
/* Default copy — every string the CMS can override. Keys are          */
/* "section.field". The in-code copy below is the fallback; rows in    */
/* the cmsContent table override it at runtime, so the studio can      */
/* reword any part of the public site without a redeploy.              */
/* ------------------------------------------------------------------ */

export const DEFAULTS: Record<string, string> = {
  // Brand / chrome
  "brand.name": "Youth Policy & Governance Lab",
  "brand.tagline": "Evidence · Participation · Policy",
  "brand.footerBlurb":
    "An evidence-led observatory tracking how young people participate in policymaking, governance and institutional decision-making across Africa and around the world.",
  "brand.footerNote": "Where participation meets policy power",

  // Hero
  "hero.eyebrow": "Youth Policy & Governance Lab",
  "hero.titleA": "Where youth participation",
  "hero.titleB": "policy power.",
  "hero.lede":
    "An evidence-led platform tracking how young people participate in policymaking, governance and institutional decision-making across Africa and around the world.",
  "hero.primaryCta": "Explore the Observatory",
  "hero.secondaryCta": "View Regional Comparisons",
  "hero.mapLabel": "Observatory — Africa",
  "hero.mapCaption":
    "Hover any country — every shape is real Natural Earth geography.",

  // Landing sections
  "observatory.eyebrow": "01 · Observatory",
  "observatory.title": "One continent, 54 policy systems, mapped to the same standard.",
  "observatory.link": "Open the full observatory",
  "observatory.mapTitle": "Global coverage view",
  "observatory.mapCaption": "Africa in focus; comparison regions pinned. Click a pin to isolate a region.",
  "observatory.f1Title": "Comparative by design",
  "observatory.f1Body":
    "Every African record sits beside a comparison set spanning Europe, Asia, the Americas and Oceania — same fields, same sourcing discipline.",
  "observatory.f2Title": "Status, never scores",
  "observatory.f2Body":
    "We record what frameworks exist and where they stand in the policy cycle. No invented indices, no unverifiable rankings.",
  "observatory.f3Title": "Gaps are data too",
  "observatory.f3Body":
    "Countries without verified records stay grey on the map. Absence of evidence is reported, not smoothed over.",

  "tracker.eyebrow": "02 · Policy Tracker",
  "tracker.title": "Follow each framework through the policy cycle.",
  "tracker.link": "Browse all records",

  "participation.eyebrow": "03 · Youth Participation",
  "participation.title": "From consultation to co-decision.",
  "participation.lede":
    "The observatory tracks four rungs of institutional participation — and where each country's mechanisms actually sit.",
  "participation.link": "Explore the participation ladder",
  "rung1.title": "Voice",
  "rung1.body": "Consultations, surveys and youth hearings convened by ministries and agencies.",
  "rung2.title": "Presence",
  "rung2.body": "Youth councils and delegates with a standing seat in institutional processes.",
  "rung3.title": "Influence",
  "rung3.body": "Drafting roles, budget lines and policy amendments attributable to youth input.",
  "rung4.title": "Co-decision",
  "rung4.body": "Reserved seats, votes on binding decisions, and co-governance structures.",

  "comparisons.eyebrow": "04 · Regional Comparisons",
  "comparisons.title": "The same question, asked of every region.",
  "comparisons.lede":
    "Does the state build dedicated youth institutions? Do young people hold reserved seats? Does participation carry budgetary weight? Compare the answers across six regions.",
  "comparisons.cta": "Open the comparison matrix",

  "research.eyebrow": "05 · Research",
  "research.title": "Working papers, briefs and a public method.",
  "research.link": "All research",

  "radarSection.eyebrow": "06 · Policy Radar — live",
  "radarSection.title": "A rolling monitor over every record, updating while you read.",
  "radarSection.lede":
    "Five participation dimensions, per-country baselines, and a signal stream of framework, consultation and representation movements.",
  "radarSection.cta": "Open the Radar",

  "cta.eyebrow": "The Lab",
  "cta.title": "Read the data. Question the gaps. Use it in your work.",
  "cta.lede":
    "The observatory is free to browse, every record names its sources, and every gap is labelled as a gap.",
  "cta.primary": "Explore the Observatory",
  "cta.secondary": "About the Lab",

  // Page intros
  "intro.radar.title": "Policy Radar",
  "intro.radar.lede":
    "A rolling monitor over the Lab's records: five participation dimensions, per-country baselines, and a live signal stream of framework, consultation and representation movements. The monitor advances every 12 seconds while this page is visible.",
  "intro.dashboard.title": "Briefing room",
  "intro.dashboard.lede": "Your watchlist, the cycle's record changes, and where to dig next.",
};

/* ------------------------------------------------------------------ */
/* Theme tokens the studio can override at runtime                     */
/* ------------------------------------------------------------------ */

export interface ThemeConfig {
  accent: string;
  mode: "inherit" | "dark" | "light";
}

export const THEME_DEFAULT: ThemeConfig = { accent: "", mode: "inherit" };

export const THEME_SWATCHES: { name: string; hex: string }[] = [
  { name: "Royal Purple", hex: "#5B21B6" },
  { name: "Deep Violet", hex: "#6D28D9" },
  { name: "Amethyst", hex: "#7C3AED" },
  { name: "Grape", hex: "#7E22CE" },
  { name: "Plum", hex: "#86198F" },
  { name: "Aubergine", hex: "#4C1D95" },
];

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

/** Reactive CMS snapshot with defaults merged in. */
export function useSiteContent() {
  const snapshot = useQuery(api.cms.snapshot, {});
  return useMemo(() => {
    const overrides = snapshot?.content ?? {};
    return { ...DEFAULTS, ...overrides };
  }, [snapshot]);
}

/** Single-value lookup for components that only need one string. */
export function useContentValue(key: string): string {
  const all = useSiteContent();
  return all[key] ?? "";
}

/** Reactive theme config. */
export function useSiteTheme(): ThemeConfig {
  const snapshot = useQuery(api.cms.snapshot, {});
  const raw = snapshot?.theme;
  return {
    accent: raw?.accent ?? THEME_DEFAULT.accent,
    mode: (raw?.mode as ThemeConfig["mode"]) ?? THEME_DEFAULT.mode,
  };
}

/** Ordered CMS entries for a collection (papers, rungs), falling back to defaults. */
export function useSiteEntries<T extends { id: string; title: string; meta?: string; body?: string }>(
  collection: string,
  fallback: T[],
): T[] {
  const snapshot = useQuery(api.cms.snapshot, {});
  return useMemo(() => {
    const rows = snapshot?.entries?.[collection];
    if (!rows || rows.length === 0) return fallback;
    return rows.map((r) => ({
      id: r._id,
      title: r.title,
      meta: r.meta ?? undefined,
      body: r.body ?? undefined,
    })) as T[];
  }, [snapshot, collection, fallback]);
}

/** True when the signed-in user is on the hardcoded allowlist. */
export function useIsAdmin(): boolean {
  const { user, isLoading } = useAuth();
  if (isLoading) return false;
  const email = user?.email ?? null;
  return (ALLOWED_EMAILS as readonly string[]).some(
    (a) => a.toLowerCase() === (email ?? "").trim().toLowerCase(),
  );
}

/** Applies the CMS theme (accent colour + dark mode) to :root. */
export function useThemeApplier() {
  const theme = useSiteTheme();
  useEffect(() => {
    const root = document.documentElement;
    if (theme.accent) {
      root.style.setProperty("--violet", theme.accent);
      // Derived tints keep chips/borders legible against the new accent.
      root.style.setProperty("--violet-soft", theme.accent);
    } else {
      root.style.removeProperty("--violet");
      root.style.removeProperty("--violet-soft");
    }
    if (theme.mode === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    return () => {
      root.style.removeProperty("--violet");
      root.style.removeProperty("--violet-soft");
      if (theme.mode === "dark") root.classList.remove("dark");
    };
  }, [theme.accent, theme.mode]);
}
