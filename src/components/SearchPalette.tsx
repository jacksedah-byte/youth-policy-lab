import { useMemo } from "react";
import { useNavigate } from "react-router";
import { useQuery } from "convex/react";
import { ArrowUpRight, CornerDownLeft } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { api } from "@/convex/_generated/api";
import { useCmsEntries, useIsAdmin } from "@/lib/cms";
import { ALL_COUNTRY_RECORDS } from "@/lib/mapData";
import { DOCUMENTS, GLOSSARY, INDICATORS } from "@/lib/enriched";

interface PageEntry {
  title: string;
  hint: string;
  to: string;
  keywords?: string;
}

const CORE_PAGES: PageEntry[] = [
  { title: "Observatory", hint: "Country records & maps", to: "/observatory", keywords: "map africa atlas records" },
  { title: "Policy Tracker", hint: "Every framework and its stage", to: "/policy-tracker", keywords: "ledger status cycle frameworks" },
  { title: "Policy Radar", hint: "Live signal monitor", to: "/radar", keywords: "signals live realtime monitor" },
  { title: "Youth Participation", hint: "Four rungs, voice to co-decision", to: "/youth-participation", keywords: "rungs participation mechanisms" },
  { title: "Regional Comparisons", hint: "Six regions, same questions", to: "/regional-comparisons", keywords: "compare regions matrix" },
  { title: "Research", hint: "Working papers, briefs, method", to: "/research", keywords: "papers publications briefs" },
  { title: "Projects", hint: "The Lab's running instruments", to: "/projects", keywords: "datasets registers audits" },
  { title: "Indicators", hint: "Numbers with provenance", to: "/indicators", keywords: "statistics data numbers" },
  { title: "Documents", hint: "The source register", to: "/documents", keywords: "sources citations register" },
  { title: "Chronology", hint: "Fifty years of institutional design", to: "/timeline", keywords: "history timeline dates" },
  { title: "Methodology", hint: "How a record earns its place", to: "/methodology", keywords: "method quality verification" },
  { title: "Glossary", hint: "Terms, defined before use", to: "/glossary", keywords: "definitions vocabulary terms" },
  { title: "About the Lab", hint: "Who publishes the record", to: "/about", keywords: "about team mission" },
];

export default function SearchPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const navigate = useNavigate();
  const isAdmin = useIsAdmin();
  const pages = useQuery(api.cms.pages, {});
  const papers = useCmsEntries("papers");

  const go = (to: string) => {
    onOpenChange(false);
    navigate(to);
  };

  const cmsPages = useMemo<PageEntry[]>(
    () =>
      (pages ?? []).map((p) => ({
        title: p.navLabel || p.title,
        hint: p.lede ?? `Studio page · /p/${p.slug}`,
        to: `/p/${p.slug}`,
      })),
    [pages],
  );

  const extraPages: PageEntry[] = [
    ...(isAdmin
      ? [{ title: "Content studio", hint: "Edit pages, media and design", to: "/cms", keywords: "cms admin edit" }]
      : []),
    { title: "Briefing room", hint: "Your watchlist and notes", to: "/dashboard", keywords: "dashboard saved" },
    { title: "Generate a briefing", hint: "Print-ready watchlist brief", to: "/briefing", keywords: "pdf export report" },
  ];

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search the Lab"
      description="Countries, frameworks, documents, terms and pages."
      className="max-w-xl"
    >
      <CommandInput placeholder="Search countries, frameworks, documents, terms…" />
      <CommandList className="max-h-[60vh]">
        <CommandEmpty>No matches. Try a country, a framework, or a glossary term.</CommandEmpty>

        <CommandGroup heading="Pages">
          {[...CORE_PAGES, ...cmsPages, ...extraPages].map((p) => (
            <CommandItem
              key={`${p.to}-${p.title}`}
              value={`${p.title} ${p.hint} ${p.keywords ?? ""}`}
              onSelect={() => go(p.to)}
            >
              <ArrowUpRight className="size-3.5 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">{p.title}</span>
                <span className="block truncate text-[11px] text-muted-foreground">{p.hint}</span>
              </span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Country records">
          {ALL_COUNTRY_RECORDS.map((rec) => (
            <CommandItem
              key={rec.id}
              value={`${rec.name} ${rec.id} ${rec.policyName ?? ""} ${rec.region} ${rec.subRegion ?? ""}`}
              onSelect={() => go(`/observatory/country/${rec.id}`)}
            >
              <span className="grid size-6 shrink-0 place-items-center rounded-[3px] bg-muted text-[9px] font-bold text-muted-foreground uppercase">
                {rec.id}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">{rec.name}</span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {rec.policyName ?? "Record under verification"}
                </span>
              </span>
              {rec.policyStatus && (
                <span className="num shrink-0 text-[9px] tracking-wide text-muted-foreground uppercase">
                  {rec.policyStatus}
                </span>
              )}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Glossary">
          {GLOSSARY.map((g) => (
            <CommandItem
              key={g.term}
              value={`${g.term} ${g.category} ${g.definition}`}
              onSelect={() => go(`/glossary?q=${encodeURIComponent(g.term)}`)}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">{g.term}</span>
                <span className="line-clamp-1 text-[11px] text-muted-foreground">{g.definition}</span>
              </span>
              <span className="num shrink-0 text-[9px] tracking-wide text-muted-foreground uppercase">
                {g.category}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>

        {papers.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Research">
              {papers.map((p) => (
                <CommandItem
                  key={p.id}
                  value={`${p.title} ${p.kind ?? ""} ${p.meta ?? ""} research paper`}
                  onSelect={() => {
                    if (p.href) {
                      onOpenChange(false);
                      window.location.href = p.href;
                    } else {
                      go("/research");
                    }
                  }}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm">{p.title}</span>
                    <span className="block truncate text-[11px] text-muted-foreground">
                      {[p.kind, p.meta].filter(Boolean).join(" · ") || "Lab publication"}
                    </span>
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}

        <CommandSeparator />

        <CommandGroup heading="Documents">
          {DOCUMENTS.map((d) => (
            <CommandItem
              key={d.id}
              value={`${d.title} ${d.type} ${d.year} ${d.countryId}`}
              onSelect={() => go("/documents")}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">{d.title}</span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {d.type} · {d.year}
                </span>
              </span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Indicators">
          {INDICATORS.map((i) => (
            <CommandItem
              key={i.key}
              value={`${i.label} ${i.key} ${i.description} indicator`}
              onSelect={() => go("/indicators")}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">{i.label}</span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {i.kind} · {i.provenance}
                </span>
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
      <div className="flex items-center justify-between gap-3 border-t border-border px-3 py-2 text-[10px] text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <CornerDownLeft className="size-3" /> open
        </span>
        <span className="num tracking-wide uppercase">⌘K to search anywhere</span>
      </div>
    </CommandDialog>
  );
}
