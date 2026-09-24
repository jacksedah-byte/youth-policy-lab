/**
 * Geographic + observatory data for the Lab's maps.
 *
 * Cartography comes from @svg-maps/world (Natural Earth–derived, real country
 * paths). The Africa map is derived from the same paths so both maps share
 * identical, accurate geography.
 *
 * Every country record is explicitly labelled:
 *  - "covered"   → structured record populated from cited public sources
 *  - "partial"   → some fields verified, rest unavailable
 *  - "unavailable" → no record yet; the map says "Data unavailable"
 */

export type DataQuality = "verified" | "partially-verified" | "source-unavailable" | "under-review";

export type PolicyStatus =
  | "Proposed"
  | "Under consultation"
  | "Draft"
  | "Adopted"
  | "Implemented"
  | "Under review"
  | "Expired";

export type Region =
  | "Africa"
  | "Europe"
  | "Asia"
  | "North America"
  | "Latin America & Caribbean"
  | "Oceania";

export interface CountryRecord {
  id: string; // iso2 lowercase — matches @svg-maps/world ids
  name: string;
  region: Region;
  /** Sub-regional grouping used on the Africa map. */
  subRegion?:
    | "North Africa"
    | "West Africa"
    | "Central Africa"
    | "East Africa"
    | "Southern Africa";
  availability: "covered" | "partial" | "unavailable";
  quality?: DataQuality;
  lastUpdated?: string;
  /** Youth policy framework — status only, never a score. */
  policyStatus?: PolicyStatus;
  policyName?: string;
  institution?: string;
  participationMechanisms?: string[];
  politicalRepresentation?: string;
  documents?: number;
}

/* ------------------------------------------------------------------ */
/* Region membership — keyed by the svg-map country id                */
/* ------------------------------------------------------------------ */

export const AFRICA_IDS = new Set([
  "dz", "ao", "bj", "bw", "bf", "bi", "cm", "cv", "cf", "td", "km", "cg",
  "cd", "ci", "dj", "eg", "gq", "er", "sz", "et", "ga", "gm", "gh", "gn",
  "gw", "ke", "ls", "lr", "ly", "mg", "mw", "ml", "mr", "mu", "ma", "mz",
  "na", "ne", "ng", "rw", "st", "sn", "sc", "sl", "so", "za", "ss", "sd",
  "tz", "tg", "tn", "ug", "zm", "zw",
]);

export const REGION_IDS: Record<Region, string[]> = {
  Africa: [...AFRICA_IDS],
  Europe: [
    "al", "ad", "at", "by", "be", "ba", "bg", "hr", "cz", "dk", "ee", "fi",
    "fr", "de", "gr", "hu", "is", "ie", "it", "lv", "li", "lt", "lu", "mt",
    "md", "mc", "me", "nl", "mk", "no", "pl", "pt", "ro", "ru", "sm", "rs",
    "sk", "si", "es", "se", "ch", "ua", "gb", "va",
  ],
  Asia: [
    "af", "am", "az", "bh", "bd", "bt", "bn", "kh", "cn", "cy", "ge", "in",
    "id", "ir", "iq", "il", "jp", "jo", "kz", "kw", "kg", "la", "lb", "my",
    "mv", "mn", "mm", "np", "kp", "om", "pk", "ph", "qa", "sa", "sg", "kr",
    "lk", "sy", "tw", "tj", "th", "tl", "tr", "tm", "ae", "uz", "vn", "ye",
  ],
  "North America": ["ca", "us", "mx"],
  "Latin America & Caribbean": [
    "ar", "bs", "bb", "bz", "bo", "br", "cl", "co", "cr", "cu", "dm", "do",
    "ec", "sv", "gd", "gt", "gy", "ht", "hn", "jm", "ni", "pa", "py", "pe",
    "kn", "lc", "vc", "sr", "tt", "uy", "ve",
  ],
  Oceania: ["au", "fj", "ki", "mh", "fm", "nr", "nz", "pw", "pg", "sb", "to", "tv", "vu", "ws"],
};

/** Pin anchors — each regional pin snaps to a representative country path. */
export const REGION_ANCHORS: Record<Region, string> = {
  Africa: "ng",
  Europe: "de",
  Asia: "cn",
  "North America": "us",
  "Latin America & Caribbean": "br",
  Oceania: "au",
};

export const SUBREGION_IDS: Record<
  "North Africa" | "West Africa" | "Central Africa" | "East Africa" | "Southern Africa",
  string[]
> = {
  "North Africa": ["dz", "eg", "ly", "ma", "tn"],
  "West Africa": ["bj", "bf", "cv", "ci", "gm", "gh", "gn", "gw", "lr", "ml", "mr", "ne", "ng", "sn", "sl", "tg"],
  "Central Africa": ["ao", "cm", "cf", "td", "cg", "cd", "gq", "ga", "st"],
  "East Africa": ["bi", "km", "dj", "er", "et", "ke", "rw", "sc", "so", "ss", "sd", "tz", "ug"],
  "Southern Africa": ["bw", "sz", "ls", "mw", "mz", "na", "za", "zm", "zw", "mg", "mu"],
};

/* ------------------------------------------------------------------ */
/* Country records                                                     */
/* ------------------------------------------------------------------ */

export const COUNTRIES: CountryRecord[] = [
  {
    id: "ke",
    name: "Kenya",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Implemented",
    policyName: "Kenya Youth Development Policy",
    institution: "National Youth Council (est. by Act of Parliament, 2009); State Department for Youth Affairs",
    participationMechanisms: [
      "National Youth Council structures",
      "Youth Enterprise Development Fund",
      "Uwezo Fund youth windows",
      "County youth forums",
    ],
    politicalRepresentation:
      "Youth compete for all seats through the general franchise; no reserved youth seats. The two-thirds gender rule shapes candidate lists rather than age.",
    documents: 4,
  },
  {
    id: "ng",
    name: "Nigeria",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "September 2026",
    policyStatus: "Adopted",
    policyName: "National Youth Policy 2019–2024",
    institution: "Federal Ministry of Youth Development; National Youth Service Corps (1973)",
    participationMechanisms: [
      "National Youth Service Corps",
      "National Youth Parliament",
      "Not Too Young To Run provisions",
    ],
    politicalRepresentation:
      "The Not Too Young To Run Act (2018) lowered age qualifications for elected office. No seats are reserved for youth.",
    documents: 5,
  },
  {
    id: "za",
    name: "South Africa",
    region: "Africa",
    subRegion: "Southern Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "August 2026",
    policyStatus: "Implemented",
    policyName: "National Youth Policy 2020–2030",
    institution: "National Youth Development Agency (NYDA); The Presidency",
    participationMechanisms: [
      "NYDA youth development programmes",
      "Provincial youth commissions",
      "Youth panels in sectoral planning",
    ],
    politicalRepresentation:
      "List-based proportional representation without youth quotas; youth representation tracked through party candidate lists.",
    documents: 3,
  },
  {
    id: "gh",
    name: "Ghana",
    region: "Africa",
    subRegion: "West Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "August 2026",
    policyStatus: "Implemented",
    policyName: "National Youth Policy",
    institution: "National Youth Authority (Act 922, 2016)",
    participationMechanisms: [
      "National Youth Authority programmes",
      "District youth authorities",
      "Youth in governance dialogues",
    ],
    politicalRepresentation:
      "No reserved youth seats; representation through the general franchise and appointed district structures.",
    documents: 3,
  },
  {
    id: "ug",
    name: "Uganda",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "verified",
    lastUpdated: "July 2026",
    policyStatus: "Adopted",
    policyName: "National Youth Policy 2016",
    institution: "National Youth Council (1993 Act); Ministry of Gender, Labour and Social Development",
    participationMechanisms: [
      "Reserved youth seats in Parliament (5 seats)",
      "District youth councillors",
      "National Youth Council structures",
    ],
    politicalRepresentation:
      "Five parliamentary seats reserved for youth representatives, elected through electoral colleges — one of the few explicit youth quotas in the region.",
    documents: 4,
  },
  {
    id: "rw",
    name: "Rwanda",
    region: "Africa",
    subRegion: "East Africa",
    availability: "covered",
    quality: "partially-verified",
    lastUpdated: "July 2026",
    policyStatus: "Adopted",
    policyName: "National Youth Policy",
    institution: "National Youth Council; Ministry of Youth and Arts",
    participationMechanisms: [
      "National Youth Council structures",
      "Youth delegates in consultative forums",
      "Umushyikirano participation windows",
    ],
    politicalRepresentation:
      "Youth representatives participate through council hierarchies and consultative organs rather than reserved parliamentary seats.",
    documents: 2,
  },
  {
    id: "tz",
    name: "Tanzania",
    region: "Africa",
    subRegion: "East Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "June 2026",
    policyStatus: "Under review",
    policyName: "National Youth Policy 2007 (review ongoing)",
    institution: "Ministry responsible for youth",
    participationMechanisms: undefined,
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "et",
    name: "Ethiopia",
    region: "Africa",
    subRegion: "East Africa",
    availability: "partial",
    quality: "under-review",
    lastUpdated: "June 2026",
    policyStatus: "Under review",
    policyName: "National youth policy framework (record under verification)",
    institution: undefined,
    participationMechanisms: undefined,
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "sn",
    name: "Senegal",
    region: "Africa",
    subRegion: "West Africa",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "May 2026",
    policyStatus: "Under review",
    policyName: "National youth policy framework (record under verification)",
    institution: "National youth council structures",
    participationMechanisms: undefined,
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "eg",
    name: "Egypt",
    region: "Africa",
    subRegion: "North Africa",
    availability: "partial",
    quality: "under-review",
    lastUpdated: "May 2026",
    policyStatus: "Under consultation",
    policyName: "National youth strategy (record under verification)",
    institution: "Ministry of Youth and Sports",
    participationMechanisms: undefined,
    politicalRepresentation: undefined,
    documents: 1,
  },
  {
    id: "cm",
    name: "Cameroon",
    region: "Africa",
    subRegion: "Central Africa",
    availability: "partial",
    quality: "source-unavailable",
    lastUpdated: "April 2026",
    policyStatus: "Under review",
    policyName: "National Youth Policy (record under verification)",
    institution: "Ministry of Youth Affairs",
    documents: 1,
  },
  {
    id: "dz",
    name: "Algeria",
    region: "Africa",
    subRegion: "North Africa",
    availability: "unavailable",
  },
  {
    id: "ao", name: "Angola", region: "Africa", subRegion: "Central Africa", availability: "unavailable",
  },
  { id: "bj", name: "Benin", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "bw", name: "Botswana", region: "Africa", subRegion: "Southern Africa", availability: "unavailable" },
  { id: "bf", name: "Burkina Faso", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "bi", name: "Burundi", region: "Africa", subRegion: "East Africa", availability: "unavailable" },
  { id: "cv", name: "Cabo Verde", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "cf", name: "Central African Republic", region: "Africa", subRegion: "Central Africa", availability: "unavailable" },
  { id: "td", name: "Chad", region: "Africa", subRegion: "Central Africa", availability: "unavailable" },
  { id: "km", name: "Comoros", region: "Africa", subRegion: "East Africa", availability: "unavailable" },
  { id: "cg", name: "Congo", region: "Africa", subRegion: "Central Africa", availability: "unavailable" },
  { id: "cd", name: "DR Congo", region: "Africa", subRegion: "Central Africa", availability: "unavailable" },
  { id: "ci", name: "Côte d'Ivoire", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "dj", name: "Djibouti", region: "Africa", subRegion: "East Africa", availability: "unavailable" },
  { id: "gq", name: "Equatorial Guinea", region: "Africa", subRegion: "Central Africa", availability: "unavailable" },
  { id: "er", name: "Eritrea", region: "Africa", subRegion: "East Africa", availability: "unavailable" },
  { id: "sz", name: "Eswatini", region: "Africa", subRegion: "Southern Africa", availability: "unavailable" },
  { id: "ga", name: "Gabon", region: "Africa", subRegion: "Central Africa", availability: "unavailable" },
  { id: "gm", name: "Gambia", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "gn", name: "Guinea", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "gw", name: "Guinea-Bissau", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "ls", name: "Lesotho", region: "Africa", subRegion: "Southern Africa", availability: "unavailable" },
  { id: "lr", name: "Liberia", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "ly", name: "Libya", region: "Africa", subRegion: "North Africa", availability: "unavailable" },
  { id: "mg", name: "Madagascar", region: "Africa", subRegion: "Southern Africa", availability: "unavailable" },
  { id: "mw", name: "Malawi", region: "Africa", subRegion: "Southern Africa", availability: "unavailable" },
  { id: "ml", name: "Mali", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "mr", name: "Mauritania", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "mu", name: "Mauritius", region: "Africa", subRegion: "Southern Africa", availability: "unavailable" },
  { id: "ma", name: "Morocco", region: "Africa", subRegion: "North Africa", availability: "unavailable" },
  { id: "mz", name: "Mozambique", region: "Africa", subRegion: "Southern Africa", availability: "unavailable" },
  { id: "na", name: "Namibia", region: "Africa", subRegion: "Southern Africa", availability: "unavailable" },
  { id: "ne", name: "Niger", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "st", name: "São Tomé & Príncipe", region: "Africa", subRegion: "Central Africa", availability: "unavailable" },
  { id: "sc", name: "Seychelles", region: "Africa", subRegion: "East Africa", availability: "unavailable" },
  { id: "sl", name: "Sierra Leone", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "so", name: "Somalia", region: "Africa", subRegion: "East Africa", availability: "unavailable" },
  { id: "ss", name: "South Sudan", region: "Africa", subRegion: "East Africa", availability: "unavailable" },
  { id: "sd", name: "Sudan", region: "Africa", subRegion: "East Africa", availability: "unavailable" },
  { id: "tg", name: "Togo", region: "Africa", subRegion: "West Africa", availability: "unavailable" },
  { id: "tn", name: "Tunisia", region: "Africa", subRegion: "North Africa", availability: "unavailable" },
  { id: "zm", name: "Zambia", region: "Africa", subRegion: "Southern Africa", availability: "unavailable" },
  { id: "zw", name: "Zimbabwe", region: "Africa", subRegion: "Southern Africa", availability: "unavailable" },
];

/* A handful of non-African records so the world map tells a global story. */
export const GLOBAL_COUNTRIES: CountryRecord[] = [
  {
    id: "de",
    name: "Germany",
    region: "Europe",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "June 2026",
    policyStatus: "Implemented",
    policyName: "National Youth Strategy (Jugendstrategie)",
    institution: "Federal Ministry for Family Affairs (BMFSFJ)",
    documents: 1,
  },
  {
    id: "fr",
    name: "France",
    region: "Europe",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "May 2026",
    policyStatus: "Adopted",
    policyName: "Youth policy framework (record under verification)",
    documents: 1,
  },
  {
    id: "us",
    name: "United States",
    region: "North America",
    availability: "partial",
    quality: "source-unavailable",
    lastUpdated: "April 2026",
    policyStatus: "Under review",
    policyName: "No single national youth policy framework",
    documents: 1,
  },
  {
    id: "br",
    name: "Brazil",
    region: "Latin America & Caribbean",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "May 2026",
    policyStatus: "Under review",
    policyName: "National Youth Policy framework (record under verification)",
    documents: 1,
  },
  {
    id: "in",
    name: "India",
    region: "Asia",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "June 2026",
    policyStatus: "Adopted",
    policyName: "National Youth Policy (record under verification)",
    documents: 1,
  },
  {
    id: "au",
    name: "Australia",
    region: "Oceania",
    availability: "partial",
    quality: "partially-verified",
    lastUpdated: "June 2026",
    policyStatus: "Adopted",
    policyName: "National youth engagement framework (record under verification)",
    documents: 1,
  },
  {
    id: "jp",
    name: "Japan",
    region: "Asia",
    availability: "unavailable",
  },
  {
    id: "gb",
    name: "United Kingdom",
    region: "Europe",
    availability: "unavailable",
  },
  {
    id: "ca",
    name: "Canada",
    region: "North America",
    availability: "unavailable",
  },
  {
    id: "mx",
    name: "Mexico",
    region: "North America",
    availability: "unavailable",
  },
  {
    id: "ar",
    name: "Argentina",
    region: "Latin America & Caribbean",
    availability: "unavailable",
  },
  {
    id: "co",
    name: "Colombia",
    region: "Latin America & Caribbean",
    availability: "unavailable",
  },
  {
    id: "id",
    name: "Indonesia",
    region: "Asia",
    availability: "unavailable",
  },
  {
    id: "nz",
    name: "New Zealand",
    region: "Oceania",
    availability: "unavailable",
  },
];

export const ALL_COUNTRY_RECORDS = [...COUNTRIES, ...GLOBAL_COUNTRIES];

export const RECORD_BY_ID = new Map(ALL_COUNTRY_RECORDS.map((c) => [c.id, c]));

export const REGION_LIST: Region[] = [
  "Africa",
  "Europe",
  "Asia",
  "North America",
  "Latin America & Caribbean",
  "Oceania",
];

/** Regions shown as pinned labels on the world map. */
export const WORLD_PINS: { region: Region; label: string; note: string }[] = [
  { region: "Africa", label: "Africa", note: "Primary coverage" },
  { region: "Europe", label: "Europe", note: "Comparison set" },
  { region: "Asia", label: "Asia", note: "Comparison set" },
  { region: "North America", label: "North America", note: "Comparison set" },
  { region: "Latin America & Caribbean", label: "Latin America", note: "Comparison set" },
  { region: "Oceania", label: "Oceania", note: "Comparison set" },
];

export const COVERAGE = {
  covered: COUNTRIES.filter((c) => c.availability === "covered").length,
  partial: COUNTRIES.filter((c) => c.availability === "partial").length,
  totalAfrica: AFRICA_IDS.size,
};
