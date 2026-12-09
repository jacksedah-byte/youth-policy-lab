import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useQuery } from "convex/react";
import { ArrowRight, Search as SearchIcon } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Input } from "@/components/ui/input";
import { EmptyList } from "@/components/institutional/Kit";

const SUGGESTIONS = [
  "Kenya",
  "governance",
  "public finance",
  "artificial intelligence",
  "devolution",
  "youth participation",
  "climate finance",
  "diplomacy",
];

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initial = params.get("q") ?? "";
  const [query, setQuery] = useState(initial);

  useEffect(() => setQuery(initial), [initial]);

  const results = useQuery(api.content.searchAll, { q: initial });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setParams(query.trim() ? { q: query.trim() } : {});
  };

  type SearchHit = { kind: string; title: string; meta: string; href: string };
  const hits = (results ?? []) as SearchHit[];
  const grouped = hits.reduce<Record<string, SearchHit[]>>((acc, item) => {
    (acc[item.kind] ??= []).push(item);
    return acc;
  }, {});

  return (
    <PageShell>
      <PageIntro
        eyebrow="Search"
        title="Search the whole platform."
        lede="Publications, commentary, projects, events, people, opportunities and verified policy records. Unpublished and restricted content never appears in results."
      />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <form onSubmit={submit} className="flex gap-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, author, keyword or institution"
              className="pl-8"
              aria-label="Search the platform"
              autoFocus
            />
          </div>
          <button
            type="submit"
            className="rounded-md bg-violet px-4 text-sm font-semibold text-paper hover:bg-violet-soft"
          >
            Search
          </button>
        </form>

        {!initial && (
          <div className="mt-6">
            <p className="text-xs text-muted-foreground">Suggested searches</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setQuery(s);
                    setParams({ q: s });
                  }}
                  className="rounded-full border border-border px-3 py-1 text-xs text-foreground/70 hover:border-violet/40 hover:text-violet"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {initial && results === undefined && (
          <p className="mt-8 text-sm text-muted-foreground">Searching…</p>
        )}

        {initial && results !== undefined && hits.length === 0 && (
          <div className="mt-8">
            <EmptyList
              title={`No record matches “${initial}”.`}
              body="Try a shorter term, a programme name, or a country. Only published records are indexed — drafts and restricted documents are excluded."
            />
          </div>
        )}

        {Object.entries(grouped).map(([kind, items]) => (
          <div key={kind} className="mt-8">
            <p className="eyebrow text-violet">
              {kind} ({items?.length ?? 0})
            </p>
            <ul className="mt-3 divide-y divide-border/70">
              {(items ?? []).map((item) => (
                <li key={item.href + item.title} className="py-3">
                  <Link to={item.href} className="group block">
                    <p className="text-[15px] font-medium tracking-tight group-hover:text-violet">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{item.meta}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="mt-10 rounded-xl border border-border/70 bg-card p-5">
          <p className="text-sm font-semibold">Looking for policy websites?</p>
          <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
            Official policy and legislative sources are listed in the documents register and
            referenced on each policy record.
          </p>
          <Link
            to="/documents"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-violet"
          >
            Open the documents register
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
