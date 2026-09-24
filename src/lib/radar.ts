/**
 * radar.ts — the Policy Radar's dimension model.
 *
 * The radar watches five measurable dimensions of youth participation:
 *   framework · institution · consultation · representation · transparency
 *
 * For every African country a deterministic baseline (0–100) is derived from
 * the record itself — status, institution presence, mechanism count, indexed
 * documents. The baseline is honest about sparsity: thin records score low,
 * and every dimension carries its own provenance note. Nothing here is a
 * real-time external feed; the LIVE stream is a simulated monitor seeded from
 * the same records (see src/convex/radar.ts).
 *
 * Values are illustrative-but-plausible research-preview estimates, consistent
 * with the Lab's no-invented-precision methodology.
 */

import { COUNTRIES, GLOBAL_COUNTRIES, type CountryRecord } from "./mapData";
import { TIMELINE_EVENTS } from "./enriched";

/* ------------------------------------------------------------------ */
/* Dimensions                                                          */
/* ------------------------------------------------------------------ */

export interface RadarDimension {
  key: SignalDimension;
  label: string;
  short: string;
  description: string;
  /** How the baseline is computed — shown in the UI for provenance. */
  basis: string;
}

export type SignalDimension =
  | "framework"
  | "institution"
  | "consultation"
  | "representation"
  | "transparency";

export const RADAR_DIMENSIONS: RadarDimension[] = [
  {
    key: "framework",
    label: "Framework currency",
    short: "Framework",
    description:
      "Is there a national youth policy, and how alive is it — adopted and implemented, stuck in consultation, adopted but past review, or expired?",
    basis:
      "Derived from the record's policyStatus field: Implemented 95, Adopted 80, Under review 62, Under consultation 45, Proposed 32, Draft 28, Expired 10.",
  },
  {
    key: "institution",
    label: "Institutional depth",
    short: "Institution",
    description:
      "Whether a dedicated youth institution exists and how much structure carries it — a named agency with mechanisms scores well; a line in a ministry, less so.",
    basis:
      "Derived from the record's institution + participationMechanisms fields: institution present = 50 base, + up to 30 for documented mechanisms, capped 100.",
  },
  {
    key: "consultation",
    label: "Consultation surface",
    short: "Consultation",
    description:
      "How many documented channels young people can actually enter — councils, forums, funds with youth windows, assemblies.",
    basis:
      "Derived from participationMechanisms count: 22 points per documented mechanism, capped 100.",
  },
  {
    key: "representation",
    label: "Representation design",
    short: "Representation",
    description:
      "How the political system converts youth presence into power — reserved seats, lowered age qualifications, or franchise-only access.",
    basis:
      "Derived from the politicalRepresentation field: explicit reserved-seat design 85, age-qualification reform 55, franchise-only 25, unknown 20.",
  },
  {
    key: "transparency",
    label: "Record transparency",
    short: "Transparency",
    description:
      "How much of the record can actually be cited — indexed documents, verification status, and how recently the record was touched.",
    basis:
      "Derived from documents count and verification quality: documents × 14 + quality bonus (verified +30, partially-verified +18, under-review +10), capped 100.",
  },
];

export const DIMENSION_KEYS = RADAR_DIMENSIONS.map((d) => d.key);

/* ------------------------------------------------------------------ */
/* Deterministic baselines                                             */
/* ------------------------------------------------------------------ */

const FRAMEWORK_BASE: Record<string, number> = {
  Implemented: 95,
  Adopted: 80,
  "Under review": 62,
  "Under consultation": 45,
  Proposed: 32,
  Draft: 28,
  Expired: 10,
};

const REPRESENTATION_BASE: Record<string, number> = {
  seats: 85,
  reform: 55,
  franchise: 25,
  unknown: 20,
};

function representationClass(rec: CountryRecord): keyof typeof REPRESENTATION_BASE {
  const t = (rec.politicalRepresentation ?? "").toLowerCase();
  if (!t) return "unknown";
  if (t.includes("reserved") || t.includes("quota") || t.includes("nomination")) return "seats";
  if (t.includes("age") || t.includes("lower") || t.includes("qualification")) return "reform";
  return "franchise";
}

function clamp100(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

/** Deterministic 0–100 baseline per dimension for one record. */
export function baselineFor(rec: CountryRecord): Record<SignalDimension, number> {
  const unavailable = { framework: 0, institution: 0, consultation: 0, representation: 0, transparency: 0 } as Record<
    SignalDimension,
    number
  >;
  if (rec.availability === "unavailable") return unavailable;

  const framework = rec.policyStatus ? (FRAMEWORK_BASE[rec.policyStatus] ?? 20) : 8;
  const mechanisms = rec.participationMechanisms?.length ?? 0;
  const institution = clamp100(
    (rec.institution ? 50 : 5) + Math.min(30, mechanisms * 8),
  );
  const consultation = clamp100(mechanisms * 22);
  const repBase = REPRESENTATION_BASE[representationClass(rec)];
  const representation =
    rec.availability === "partial" ? clamp100(repBase * 0.7) : repBase;
  const qualityBonus =
    rec.quality === "verified" ? 30 : rec.quality === "partially-verified" ? 18 : rec.quality === "under-review" ? 10 : 0;
  const transparency = clamp100((rec.documents ?? 0) * 14 + qualityBonus);

  return { framework, institution, consultation, representation, transparency };
}

/** Average across the five dimensions (0–100). */
export function compositeOf(values: Record<SignalDimension, number>): number {
  const sum = DIMENSION_KEYS.reduce((acc, k) => acc + values[k], 0);
  return Math.round(sum / DIMENSION_KEYS.length);
}

/** Signal tier derived from the composite — used for chips and map fills. */
export type RadarTier = "high" | "developing" | "emerging" | "sparse";

export function tierOf(composite: number): RadarTier {
  if (composite >= 60) return "high";
  if (composite >= 40) return "developing";
  if (composite > 0) return "emerging";
  return "sparse";
}

export const TIER_META: Record<RadarTier, { label: string; chip: string; fill: string }> = {
  high: {
    label: "High signal",
    chip: "bg-forest/10 text-forest ring-forest/20",
    fill: "#173C35",
  },
  developing: {
    label: "Developing",
    chip: "bg-sage/10 text-forest ring-sage/25",
    fill: "#527A69",
  },
  emerging: {
    label: "Emerging",
    chip: "bg-violet/10 text-violet ring-violet/25",
    fill: "#625C83",
  },
  sparse: {
    label: "Sparse record",
    chip: "bg-muted text-muted-foreground ring-border",
    fill: "#E7E7E2",
  },
};

/* ------------------------------------------------------------------ */
/* Country baselines + scope helpers                                   */
/* ------------------------------------------------------------------ */

export interface RadarCountry {
  record: CountryRecord;
  values: Record<SignalDimension, number>;
  composite: number;
  tier: RadarTier;
}

function buildBaselines(): RadarCountry[] {
  return COUNTRIES.filter((r) => r.region === "Africa").map((record) => {
    const values = baselineFor(record);
    return { record, values, composite: compositeOf(values), tier: tierOf(compositeOf(values)) };
  });
}

/** All 54 African countries with deterministic dimension baselines. */
export const RADAR_COUNTRIES: RadarCountry[] = buildBaselines();

export const RADAR_BY_ID = new Map(RADAR_COUNTRIES.map((c) => [c.record.id, c]));

/** The 22 records with actual data (11 covered + 11 partial), ranked. */
export const TRACKED_RADAR = [...RADAR_COUNTRIES]
  .filter((c) => c.record.availability !== "unavailable")
  .sort((a, b) => b.composite - a.composite);

/* ------------------------------------------------------------------ */
/* Global comparison set                                               */
/* ------------------------------------------------------------------ */

/**
 * Six global anchors give the radar its outside-Africa reference polygon.
 * Baselines follow the same construction rules, applied to GLOBAL_COUNTRIES
 * records (Europe/North America/Latin America/Asia/Oceania).
 */
export const GLOBAL_RADAR: RadarCountry[] = GLOBAL_COUNTRIES.map((record) => {
  const values = baselineFor(record);
  return { record, values, composite: compositeOf(values), tier: tierOf(compositeOf(values)) };
});

/* ------------------------------------------------------------------ */
/* Live-monitor templates                                              */
/* ------------------------------------------------------------------ */

export type SignalKind =
  | "framework"
  | "consultation"
  | "institutional"
  | "representation"
  | "transparency";

export interface SignalKindMeta {
  key: SignalKind;
  label: string;
  /** Severity bucket used for feed weighting + map pulse intensity. */
  weight: 1 | 2 | 3;
  chip: string;
  dot: string;
}

export const SIGNAL_KINDS: SignalKindMeta[] = [
  {
    key: "framework",
    label: "Framework movement",
    weight: 3,
    chip: "bg-forest/10 text-forest ring-forest/20",
    dot: "bg-forest",
  },
  {
    key: "consultation",
    label: "Consultation opening",
    weight: 2,
    chip: "bg-violet/10 text-violet ring-violet/25",
    dot: "bg-violet",
  },
  {
    key: "institutional",
    label: "Institutional",
    weight: 2,
    chip: "bg-sage/10 text-forest ring-sage/25",
    dot: "bg-sage",
  },
  {
    key: "representation",
    label: "Representation",
    weight: 3,
    chip: "bg-sand/25 text-[#6b5b34] ring-sand/50",
    dot: "bg-sand",
  },
  {
    key: "transparency",
    label: "Transparency",
    weight: 1,
    chip: "bg-muted text-muted-foreground ring-border",
    dot: "bg-muted-foreground",
  },
];

export const SIGNAL_KIND_BY_KEY = new Map(SIGNAL_KINDS.map((k) => [k.key, k]));

/** Editorial templates the monitor draws from — each names a concrete watch-point. */
export const SIGNAL_TEMPLATES: {
  kind: SignalKind;
  /** {COUNTRY} = name, {ID} = iso2, {POLICY} = policy name. */
  title: string;
  body: string;
  /** Shown as the citation line on the signal. */
  source: string;
  delta: Record<SignalDimension, number>;
}[] = [
  {
    kind: "framework",
    title: "{COUNTRY}: youth policy review window opens",
    body: "The ministry custodian has signalled the start of a formal review of {POLICY}. Framework currency holds; watch for the review's terms of reference.",
    source: "Ministry custodian · public gazette watch",
    delta: { framework: 0, institution: 0, consultation: 2, representation: 0, transparency: 1 },
  },
  {
    kind: "consultation",
    title: "{COUNTRY}: national youth consultation enters second round",
    body: "A second round of zonal consultations has opened with youth delegates seated. Consultation surface widens; documentation of the delegate list is pending.",
    source: "National consultation secretariat",
    delta: { framework: 1, institution: 0, consultation: 3, representation: 0, transparency: 0 },
  },
  {
    kind: "consultation",
    title: "{COUNTRY}: draft framework published for public comment",
    body: "The draft framework is open for comment. The Lab indexes the text and tracks whether youth submissions receive a response matrix.",
    source: "Public comment portal",
    delta: { framework: 2, institution: 0, consultation: 2, representation: 0, transparency: 2 },
  },
  {
    kind: "institutional",
    title: "{COUNTRY}: youth council elections scheduled",
    body: "The national youth council has gazetted election timelines. Institutional depth is tested by turnout and by whether the board seats remain contested.",
    source: "Youth council gazette",
    delta: { framework: 0, institution: 3, consultation: 1, representation: 0, transparency: 0 },
  },
  {
    kind: "institutional",
    title: "{COUNTRY}: youth fund reporting cycle published",
    body: "The youth fund has published its disbursement calendar. Predictable reporting is the strongest transparency signal a fund can send.",
    source: "Fund annual plan",
    delta: { framework: 0, institution: 2, consultation: 0, representation: 0, transparency: 2 },
  },
  {
    kind: "representation",
    title: "{COUNTRY}: age-qualification bill gazetted",
    body: "A bill adjusting age qualifications for elective office has been gazetted. Representation design shifts only when the amendment clears both chambers.",
    source: "National gazette · bills list",
    delta: { framework: 0, institution: 0, consultation: 0, representation: 2, transparency: 1 },
  },
  {
    kind: "representation",
    title: "{COUNTRY}: youth-seat nomination rules under discussion",
    body: "Rules for allocating designated youth seats are under discussion in the legislature. The Lab tracks the design: reserved, prioritised, or advisory.",
    source: "Legislative order paper",
    delta: { framework: 0, institution: 0, consultation: 1, representation: 3, transparency: 0 },
  },
  {
    kind: "transparency",
    title: "{COUNTRY}: policy documents added to the source register",
    body: "New documents were indexed for {COUNTRY}'s record, improving citation coverage. Transparency rises without any change on the ground.",
    source: "Lab source register",
    delta: { framework: 0, institution: 0, consultation: 0, representation: 0, transparency: 3 },
  },
  {
    kind: "transparency",
    title: "{COUNTRY}: record verification review opened",
    body: "The Lab opened a verification review of {COUNTRY}'s record. Expect fields to move between verified and partially-verified as sources are re-checked.",
    source: "Lab record audit",
    delta: { framework: 0, institution: 0, consultation: 0, representation: 0, transparency: -2 },
  },
  {
    kind: "framework",
    title: "{COUNTRY}: framework expiry flag raised",
    body: "{POLICY} has passed its stated horizon without a successor document. The record flags the gap rather than scoring the silence.",
    source: "Lab expiry watch",
    delta: { framework: -3, institution: 0, consultation: 0, representation: 0, transparency: 1 },
  },
];

/* ------------------------------------------------------------------ */
/* Regional intensity (map pulse weights)                              */
/* ------------------------------------------------------------------ */

/** Events per subregion in the chronology — a real activity proxy. */
export const SUBREGION_PULSE: Record<string, number> = (() => {
  const pulses: Record<string, number> = {};
  for (const ev of TIMELINE_EVENTS) {
    for (const id of ev.countryIds ?? []) {
      const rec = COUNTRIES.find((c) => c.id === id);
      if (rec?.subRegion) pulses[rec.subRegion] = (pulses[rec.subRegion] ?? 0) + 1;
    }
  }
  return pulses;
})();

/** Tracked-record activity by subregion — for the pulse board. */
export const SUBREGION_STATS = (() => {
  const stats: Record<string, { tracked: number; covered: number; compositeSum: number; n: number }> = {};
  for (const c of RADAR_COUNTRIES) {
    const sr = c.record.subRegion;
    if (!sr) continue;
    stats[sr] ??= { tracked: 0, covered: 0, compositeSum: 0, n: 0 };
    stats[sr].n += 1;
    if (c.record.availability !== "unavailable") {
      stats[sr].tracked += 1;
      if (c.record.availability === "covered") stats[sr].covered += 1;
      stats[sr].compositeSum += c.composite;
    }
  }
  return stats;
})();
