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
  // Brand / chrome — the institutional name stays configurable until the
  // final name is confirmed. Editing `brand.name` renames the whole site.
  "brand.name": "Kenya Policy & Governance Lab",
  "brand.tagline": "Ideas · Evidence · Impact",
  "brand.slogan": "IDEAS. EVIDENCE. IMPACT.",
  "brand.footerBlurb":
    "An independent, Africa-centred policy research and governance initiative examining the policies, institutions and systems shaping Kenya, Africa and the wider world.",
  "brand.footerNote": "Research · Analyse · Monitor · Convene · Recommend",
  "footer.independence":
    "The Lab chooses its research questions, methods and conclusions. No funder, partner or government holds approval over findings. Funding and conflicts of interest are disclosed alongside the work.",
  "social.x": "",
  "social.linkedin": "",
  "contact.email": "",
  "contact.phone": "",
  "contact.address": "Nairobi, Kenya",

  // Hero
  "hero.eyebrow": "Kenya Policy & Governance Lab",
  "hero.titleA": "Understanding policy. Strengthening institutions.",
  "hero.titleB": "Shaping Africa's future.",
  "hero.lede":
    "We investigate the policies, institutions and governance systems shaping Kenya, Africa and the wider world. Through independent research, policy intelligence and strategic dialogue, we generate evidence and ideas that contribute to better public decision-making.",
  "hero.primaryCta": "Explore Our Research",
  "hero.secondaryCta": "Read Our Publications",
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

  // Navigation
  "nav.home": "Home",
  "nav.dialogues": "Policy Dialogues",
  "nav.observatory": "Observatory",
  "nav.policy-tracker": "Policy Tracker",
  "nav.radar": "Radar",
  "nav.youth-participation": "Youth Participation",
  "nav.regional-comparisons": "Regional Comparisons",
  "nav.research": "Research",
  "nav.projects": "Projects",
  "nav.about": "About",
  "nav.resourcesLabel": "Resources",
  "nav.exploreData": "Explore the Data",
  "nav.signIn": "Sign in",
  "nav.briefingRoom": "Briefing room",
  "nav.signOut": "Sign out",
  "nav.searchAria": "Search the data",
  "nav.menuOpen": "Open menu",
  "nav.menuClose": "Close menu",

  // Resources dropdown
  "resources.indicators.label": "Indicators",
  "resources.indicators.desc": "Numbers with provenance attached",
  "resources.documents.label": "Documents",
  "resources.documents.desc": "The full source register",
  "resources.timeline.label": "Chronology",
  "resources.timeline.desc": "50 years of institutional design",
  "resources.methodology.label": "Methodology",
  "resources.methodology.desc": "How records earn their place",
  "resources.glossary.label": "Glossary",
  "resources.glossary.desc": "Terms, defined before use",

  // Footer link columns
  "footer.col1.title": "Data",
  "footer.col1.l1": "Observatory",
  "footer.col1.l2": "Policy Tracker",
  "footer.col1.l3": "Policy Radar",
  "footer.col1.l4": "Regional Comparisons",
  "footer.col1.l5": "Indicators",
  "footer.col2.title": "Analysis",
  "footer.col2.l1": "Youth Participation",
  "footer.col2.l2": "Chronology",
  "footer.col2.l3": "Research",
  "footer.col2.l4": "Projects",
  "footer.col3.title": "Lab",
  "footer.col3.l1": "About",
  "footer.col3.l2": "Methodology",
  "footer.col3.l3": "Documents register",
  "footer.col3.l4": "Glossary",
  "footer.col3.l5": "Briefing room",
  "footer.cartography": "Cartography — Natural Earth · CC-BY 4.0",
  "footer.copyright": "Research preview — records cite public sources.",

  // Interior page intros
  "intro.observatory.eyebrow": "Observatory",
  "intro.observatory.title": "The state of youth policy, country by country.",
  "intro.observatory.lede":
    "Structured records for African youth policy frameworks — what exists, what stage it has reached, and which institutions carry it — with a comparison set spanning five other regions. Grey countries are known gaps, not omissions.",
  "intro.tracker.eyebrow": "Policy Tracker",
  "intro.tracker.title": "Every framework, its stage, its sources.",
  "intro.tracker.lede":
    "A running ledger of national youth policy frameworks — proposed, consulted on, adopted, implemented or under review — plus partial records where verification is still under way. Status describes the policy cycle only; the Lab publishes no scores.",
  "intro.participation.eyebrow": "Youth Participation",
  "intro.participation.title": "Four rungs from voice to co-decision.",
  "intro.participation.lede":
    "Participation is not one thing. The Lab distinguishes mechanisms that give young people a voice, a presence, an influence, and finally a vote — and records which of the four each country's arrangements actually provide.",
  "intro.comparisons.eyebrow": "Regional Comparisons",
  "intro.comparisons.title": "The same questions, asked of every region.",
  "intro.comparisons.lede":
    "Comparison is the Lab's core discipline: identical questions about institutions, representation and money, posed to every region — with Africa in primary focus and the other five regions as the comparison set.",
  "intro.research.eyebrow": "Research",
  "intro.research.title": "Working papers, briefs and a public method.",
  "intro.research.lede":
    "The Lab publishes its reasoning, not just its results: how records are verified, why no scores are published, and what the comparative record shows when youth policy is taken seriously as an institution.",
  "intro.projects.eyebrow": "Projects",
  "intro.projects.title": "The Lab's running instruments.",
  "intro.projects.lede":
    "Each project is a standing instrument that feeds the observatory — a dataset, a register, an audit — with a defined scope and a public status. Nothing here is decorative; every project ends in a record.",
  "intro.about.eyebrow": "About the Lab",
  "intro.about.title": "Evidence on youth participation, built to be checked.",
  "intro.about.lede":
    "The Youth Policy & Governance Lab exists because the debate about young people in governance is full of assertion and thin on verifiable record. We publish what can be cited, mark what cannot, and let the gaps speak.",
  "intro.indicators.eyebrow": "Indicators",
  "intro.indicators.title": "Numbers with their provenance attached.",
  "intro.indicators.lede":
    "Every indicator carries three things most dashboards omit: where the number came from, what kind of number it is — estimated or reported — and why it should not be over-read. Indicators here are context for the records, never scores of them.",
  "intro.documents.eyebrow": "Documents",
  "intro.documents.title": "The source register, open to inspection.",
  "intro.documents.lede":
    "Every field in the observatory traces to a document in this register. Each entry records its type, indexing status and what it verified — because a claim is only as good as its citation trail.",
  "intro.timeline.eyebrow": "Chronology",
  "intro.timeline.title": "Fifty years of institutional design, one line.",
  "intro.timeline.lede":
    "Youth governance institutions were not built in one moment but accumulated across five decades — statutes, seats, funds and frameworks, each with a date. The chronology shows the accumulation; the observatory shows what it adds up to.",
  "intro.methodology.eyebrow": "Methodology",
  "intro.methodology.title": "How a record earns its place on the map.",
  "intro.methodology.lede":
    "The Lab's claims are only as strong as the process behind them. This page is that process, written out: what each field means, how it gets filled, what the quality marks say, where the method stops — and everything that changed, dated.",
  "intro.glossary.eyebrow": "Glossary",
  "intro.glossary.title": "The Lab's vocabulary, defined before it is used.",
  "intro.glossary.lede":
    "Terms of art do the quiet work of making comparison possible. Each definition below is the one the record fields are actually filled against — not a paraphrase added after the fact.",

  // Auth page
  "auth.eyebrow": "Private access",
  "auth.title": "Access the Lab",
  "auth.lede":
    "Sign in with an authorised email to reach the briefing room, watchlists and the content studio.",

  // Dashboard
  "dash.greeting": "Good to see you",
  "dash.sub": "The briefing room is where your watchlist meets the cycle's changes.",

  // Country profile fallbacks
  "country.unknownTitle": "That country is not in the record.",
  "country.backLabel": "Back to the observatory",
  "country.noRecord":
    "No verified record exists in the observatory yet. The Lab reports this gap rather than estimating. Below, everything the platform can still say — demographic context, chronology, and the record's own history — is shown with its provenance.",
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
/* Site assets — logo, favicon, document title, meta description       */
/* ------------------------------------------------------------------ */

export interface AssetsConfig {
  logoUrl: string;
  faviconUrl: string;
  siteTitle: string;
  metaDescription: string;
}

export const ASSETS_DEFAULT: AssetsConfig = {
  logoUrl: "",
  faviconUrl: "/logo.svg",
  siteTitle: "Kenya Policy & Governance Lab",
  metaDescription:
    "An independent, Africa-centred policy research and governance initiative examining the policies, institutions and systems shaping Kenya, Africa and the wider world.",
};

/** Reactive asset config. Logo URL empty means "use the built-in wordmark glyph". */
export function useSiteAssets(): AssetsConfig {
  const snapshot = useQuery(api.cms.snapshot, {});
  const c = snapshot?.content ?? {};
  return {
    logoUrl: c["assets.logoUrl"] ?? ASSETS_DEFAULT.logoUrl,
    faviconUrl: c["assets.faviconUrl"] ?? ASSETS_DEFAULT.faviconUrl,
    siteTitle: c["assets.siteTitle"] ?? ASSETS_DEFAULT.siteTitle,
    metaDescription: c["assets.metaDescription"] ?? ASSETS_DEFAULT.metaDescription,
  };
}

/**
 * Applies CMS assets to the document head: favicon link, <title>, meta
 * description. Safe for SPA navigation (runs once per asset change).
 */
export function useAssetsApplier() {
  const assets = useSiteAssets();
  useEffect(() => {
    // Favicon — replace any existing icon link.
    if (assets.faviconUrl) {
      const isSvg = assets.faviconUrl.endsWith(".svg");
      let link = document.querySelector<HTMLLinkElement>("link[rel='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.type = isSvg ? "image/svg+xml" : "image/png";
      link.href = assets.faviconUrl;
    }
    // Document title.
    if (assets.siteTitle) document.title = assets.siteTitle;
    // Meta description.
    if (assets.metaDescription) {
      let meta = document.querySelector<HTMLMetaElement>("meta[name='description']");
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "description";
        document.head.appendChild(meta);
      }
      meta.content = assets.metaDescription;
    }
  }, [assets.faviconUrl, assets.siteTitle, assets.metaDescription]);
}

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

export interface CmsEntry {
  id: string;
  title: string;
  kind?: string;
  meta?: string;
  body?: string;
  href?: string;
  order: number;
}

/**
 * Ordered entries for a studio collection ("papers", "rungs"). Empty array
 * means nothing is stored yet — callers fall back to their in-code copy.
 * Reactive: whatever the studio saves renders on the public site at once.
 */
export function useCmsEntries(collection: string): CmsEntry[] {
  const snapshot = useQuery(api.cms.snapshot, {});
  return useMemo(() => {
    const rows = snapshot?.entries?.[collection];
    if (!rows) return [];
    return rows.map((r) => ({
      id: r._id,
      title: r.title,
      kind: r.kind ?? undefined,
      meta: r.meta ?? undefined,
      body: r.body ?? undefined,
      href: r.href ?? undefined,
      order: r.order,
    }));
  }, [snapshot, collection]);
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
