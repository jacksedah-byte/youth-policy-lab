import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { FileText, Search } from "lucide-react";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Input } from "@/components/ui/input";
import { RECORD_BY_ID } from "@/lib/mapData";
import { DOCUMENTS } from "@/lib/enriched";

const TYPES = [
  "All types",
  "National youth policy",
  "Act or statute",
  "Strategy or plan",
  "Council document",
  "Budget or fund report",
  "Review or evaluation",
] as const;

const STATUS_STYLE: Record<string, string> = {
  Indexed: "bg-forest/10 text-forest ring-forest/20",
  "In review": "bg-sand/25 text-[#6b5b34] ring-sand/50",
  "Partial text": "bg-violet/10 text-violet ring-violet/25",
};

export default function Documents() {
  const [searchParams, setSearchParams] = useSearchParams();
  const typeParam = searchParams.get("type");
  const [query, setQuery] = useState("");

  const setType = (t: string) => {
    const next = new URLSearchParams(searchParams);
    if (t === "All types") next.delete("type");
    else next.set("type", t);
    setSearchParams(next, { replace: true });
  };

  const docs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DOCUMENTS.filter((d) => {
      if (typeParam && d.type !== typeParam) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.note.toLowerCase().includes(q) ||
        (RECORD_BY_ID.get(d.countryId)?.name ?? "").toLowerCase().includes(q)
      );
    }).sort((a, b) => b.year.localeCompare(a.year));
  }, [query, typeParam]);

  const typeCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of DOCUMENTS) m.set(d.type, (m.get(d.type) ?? 0) + 1);
    return m;
  }, []);

  return (
    <PageShell>
      <PageIntro
        eyebrow="Documents"
        title="The source register, open to inspection."
        lede="Every field in the observatory traces to a document in this register. Each entry records its type, indexing status and what it verified — because a claim is only as good as its citation trail."
        accent="sand"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {/* Type filter strip */}
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => {
            const active = typeParam === t || (t === "All types" && !typeParam);
            return (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-forest text-paper"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
                {t !== "All types" && (
                  <span className="num ml-1.5 opacity-60">{typeCounts.get(t) ?? 0}</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            <span className="num font-semibold text-foreground">{docs.length}</span>{" "}
            document{docs.length === 1 ? "" : "s"}
            {typeParam ? ` · ${typeParam}` : ""}
          </p>
          <div className="relative">
            <Search className="absolute top-2.5 left-3 size-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search titles, notes, countries…"
              className="w-72 pl-9"
            />
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {docs.map((d) => {
            const country = RECORD_BY_ID.get(d.countryId);
            return (
              <article
                key={d.id}
                className="thin-frame group flex flex-col rounded-xl bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-22px_rgba(17,19,21,0.5)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-forest/6 text-forest">
                      <FileText className="size-4.5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold tracking-tight">{d.title}</p>
                      <p className="num mt-0.5 text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                        {d.type} · {d.year}
                        {d.pages ? ` · ${d.pages} pp.` : ""}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                      STATUS_STYLE[d.status] ?? "bg-muted text-muted-foreground ring-border"
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {d.note}
                </p>
                {country && (
                  <Link
                    to={`/observatory/country/${d.countryId}`}
                    className="mt-4 inline-flex items-center gap-1.5 border-t border-border/70 pt-3 text-xs font-semibold text-forest"
                  >
                    <span className="grid size-5 place-items-center rounded-[3px] bg-forest/8 text-[9px] font-bold uppercase">
                      {d.countryId}
                    </span>
                    {country.name} record
                    <span className="opacity-0 transition-opacity group-hover:opacity-100">→</span>
                  </Link>
                )}
              </article>
            );
          })}
          {docs.length === 0 && (
            <p className="col-span-full rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
              No documents match that filter.
            </p>
          )}
        </div>
      </section>
    </PageShell>
  );
}
