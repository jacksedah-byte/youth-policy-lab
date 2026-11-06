import { useEffect } from "react";
import { useLocation } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { RECORD_BY_ID } from "@/lib/mapData";
import { useSiteAssets } from "@/lib/cms";

/**
 * Per-route document metadata: title, description, canonical URL and basic
 * Open Graph tags. Runs app-wide so every page is shareable instead of all
 * inheriting the site-wide description.
 */

const FALLBACK_TITLE = "Youth Policy & Governance Lab";

const ROUTES: Record<string, { title: string; description: string }> = {
  "/observatory": {
    title: "Observatory",
    description:
      "Structured country records on youth policy frameworks — what exists, what stage it has reached, and which institutions carry it.",
  },
  "/policy-tracker": {
    title: "Policy Tracker",
    description:
      "A running ledger of national youth policy frameworks by position in the policy cycle, with sources and verification status.",
  },
  "/radar": {
    title: "Policy Radar",
    description:
      "A live monitor over the Lab's records: five participation dimensions, per-country baselines and a rolling signal stream.",
  },
  "/youth-participation": {
    title: "Youth Participation",
    description:
      "Four rungs of institutional participation — voice, presence, influence and co-decision — and where each country's mechanisms sit.",
  },
  "/regional-comparisons": {
    title: "Regional Comparisons",
    description:
      "The same questions about institutions, representation and budgets, asked of six regions with Africa in primary focus.",
  },
  "/research": {
    title: "Research",
    description:
      "Working papers, methods briefs and comparative notes, with the Lab's method published alongside its findings.",
  },
  "/projects": {
    title: "Projects",
    description:
      "The Lab's standing instruments — datasets, registers and audits — each with a defined scope and public status.",
  },
  "/indicators": {
    title: "Indicators",
    description:
      "Context indicators with provenance attached: where each number came from, what kind it is, and how not to over-read it.",
  },
  "/documents": {
    title: "Documents",
    description:
      "The source register behind every observatory field, with document type, indexing status and what it verified.",
  },
  "/timeline": {
    title: "Chronology",
    description:
      "Fifty years of youth governance institution-building — statutes, seats, funds and frameworks, dated.",
  },
  "/methodology": {
    title: "Methodology",
    description:
      "How a country record earns its place: field definitions, quality marks, limits and a dated changelog.",
  },
  "/glossary": {
    title: "Glossary",
    description:
      "The Lab's terms of art, defined before use and matched to the record fields they fill.",
  },
  "/about": {
    title: "About the Lab",
    description:
      "Why the Youth Policy & Governance Lab publishes verifiable youth-participation records — and marks what cannot be verified.",
  },
  "/dashboard": {
    title: "Briefing room",
    description: "Your watchlist, field notes and the cycle's record changes.",
  },
  "/briefing": {
    title: "Watchlist briefing",
    description: "A print-ready briefing generated from tracked country records and field notes.",
  },
  "/auth": {
    title: "Sign in",
    description: "Sign in with an authorised Lab account.",
  },
};

function setMeta(key: string, content: string, attr: "name" | "property" = "name") {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}='${key}']`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

export function useRouteMeta() {
  const { pathname } = useLocation();
  const assets = useSiteAssets();

  const slug = pathname.startsWith("/p/")
    ? decodeURIComponent(pathname.slice(3)).replace(/\/$/, "")
    : "";
  const page = useQuery(api.cms.pageBySlug, slug ? { slug } : "skip");

  const countryId = pathname.match(/^\/observatory\/country\/([^/]+)\/?$/)?.[1];
  const rec = countryId ? RECORD_BY_ID.get(countryId) : undefined;

  useEffect(() => {
    const brand = assets.siteTitle || FALLBACK_TITLE;
    let title = brand;
    let description = assets.metaDescription;

    if (rec) {
      title = `${rec.name}${rec.policyName ? ` — ${rec.policyName}` : ""} · ${brand}`;
      description = `Observatory record for ${rec.name}: ${
        rec.policyName ?? "framework under verification"
      }, status ${rec.policyStatus ?? "partial record"}${
        rec.institution ? `, led by ${rec.institution}` : ""
      }. Sources, gaps and participation mechanisms listed.`;
    } else if (page) {
      title = `${page.title} · ${brand}`;
      description = page.lede?.trim() || assets.metaDescription;
    } else if (ROUTES[pathname]) {
      title = `${ROUTES[pathname].title} · ${brand}`;
      description = ROUTES[pathname].description;
    }

    document.title = title;
    setMeta("description", description);
    setMeta("og:title", title, "property");
    setMeta("og:description", description, "property");
    setMeta("og:type", "website", "property");
    const url = `${window.location.origin}${pathname}`;
    setMeta("og:url", url, "property");

    let canonical = document.head.querySelector<HTMLLinkElement>("link[rel='canonical']");
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = url;
  }, [pathname, rec, page, assets.siteTitle, assets.metaDescription]);
}
