import type { CountryRecord } from "@/lib/mapData";

/**
 * Client-side exports — no backend needed. Records are already public data, so
 * researchers can take them into a spreadsheet or a citation manager.
 */

const SITE = "Youth Policy & Governance Lab";

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

function escapeCsv(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) return "";
  const cols = Object.keys(rows[0]);
  const lines = [cols.join(","), ...rows.map((r) => cols.map((c) => escapeCsv(r[c])).join(","))];
  return `\uFEFF${lines.join("\r\n")}`;
}

function accessedDate(): string {
  return new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

/** Stable citation for a country record, in a chicago-ish register. */
export function citationFor(rec: CountryRecord): string {
  const title = rec.policyName
    ? `“${rec.policyName}”`
    : `${rec.name} — youth policy record (under verification)`;
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  return `${SITE}. ${title}. ${rec.name}, Observatory. Accessed ${accessedDate()}. ${origin}/observatory/country/${rec.id}`;
}

export function recordJson(rec: CountryRecord): string {
  return JSON.stringify(
    {
      source: SITE,
      record: rec,
      citation: citationFor(rec),
      exportedAt: new Date().toISOString(),
    },
    null,
    2,
  );
}

export function recordCsv(rec: CountryRecord): string {
  return toCsv([
    {
      ISO: rec.id,
      Country: rec.name,
      Region: rec.region,
      Subregion: rec.subRegion ?? "",
      Framework: rec.policyName ?? "",
      Status: rec.policyStatus ?? "",
      Institution: rec.institution ?? "",
      Quality: rec.quality ?? "",
      Availability: rec.availability,
      "Last updated": rec.lastUpdated ?? "",
    },
  ]);
}
