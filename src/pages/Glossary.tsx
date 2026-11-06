import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import { useSiteContent } from "@/lib/cms";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Input } from "@/components/ui/input";
import { GLOSSARY } from "@/lib/enriched";

const CATEGORIES = ["All", "Participation", "Institutions", "Policy cycle", "Finance", "Method"] as const;

const CATEGORY_ACCENT: Record<string, string> = {
  Participation: "text-forest",
  Institutions: "text-violet",
  "Policy cycle": "text-sage",
  Finance: "text-[#6b5b34]",
  Method: "text-violet-soft",
};

export default function Glossary() {
  const content = useSiteContent();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  // Search results (and the command palette) can deep-link a single term.
  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setQuery(q);
  }, [searchParams]);

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY.filter((g) => {
      if (category !== "All" && g.category !== category) return false;
      if (!q) return true;
      return (
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q)
      );
    }).sort((a, b) => a.term.localeCompare(b.term));
  }, [category, query]);

  return (
    <PageShell>
      <PageIntro
        eyebrow={content["intro.glossary.eyebrow"]}
        title={content["intro.glossary.title"]}
        lede={content["intro.glossary.lede"]}
        accent="sage"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  category === c
                    ? "bg-forest text-paper"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search terms…"
              className="w-64 pl-9"
            />
          </div>
        </div>

        <div className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {entries.map((g) => (
            <div key={g.term} className="border-t border-border pt-4">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-serif-display text-xl leading-snug text-foreground">
                  {g.term}
                </p>
                <p
                  className={`num shrink-0 text-[9px] tracking-[0.14em] uppercase ${
                    CATEGORY_ACCENT[g.category] ?? "text-muted-foreground"
                  }`}
                >
                  {g.category}
                </p>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {g.definition}
              </p>
              {g.seeAlso && g.seeAlso.length > 0 && (
                <p className="num mt-2 text-[10px] tracking-wide text-muted-foreground/70">
                  See also: {g.seeAlso.join(" · ")}
                </p>
              )}
            </div>
          ))}
          {entries.length === 0 && (
            <p className="col-span-full rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              No terms match that search.
            </p>
          )}
        </div>
      </section>
    </PageShell>
  );
}
