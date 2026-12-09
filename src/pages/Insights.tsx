import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { ArrowRight, Search } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Input } from "@/components/ui/input";
import { EDITORIAL_CATEGORIES } from "@/lib/institution";
import {
  EmptyList,
  SelectInput,
  formatDate,
  Prose,
} from "@/components/institutional/Kit";

export default function Insights() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const articles = useQuery(api.content.listArticles, {
    q: q.trim() || undefined,
    category: category || undefined,
  });

  return (
    <PageShell>
      <PageIntro
        eyebrow="Insights"
        title="Commentary, analysis and argument."
        lede="Shorter, timely writing from the Lab's researchers and contributors. Commentary is editorially reviewed and fact-checked, and it is clearly distinguished from formal research publications."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search commentary by title, author or argument"
              className="pl-8"
              aria-label="Search commentary"
            />
          </div>
          <div className="sm:w-64">
            <SelectInput
              value={category}
              onChange={setCategory}
              options={EDITORIAL_CATEGORIES}
              placeholder="All categories"
            />
          </div>
        </div>

        {articles === undefined ? (
          <p className="mt-8 text-sm text-muted-foreground">Loading commentary…</p>
        ) : articles.length === 0 ? (
          <div className="mt-8">
            <EmptyList
              title={q || category ? "No commentary matches this search." : "The editorial feed is being prepared."}
              body={
                q || category
                  ? "Try a different keyword or category. Only published commentary is indexed."
                  : "Commentary passes through draft, editorial review, fact-check and approval before publication. Published pieces appear here with author and date."
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {articles.map((a) => (
              <article
                key={a._id}
                className="thin-frame group flex flex-col rounded-xl bg-card p-6 transition-all hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="eyebrow text-violet">{a.category}</p>
                  <p className="num text-[11px] text-muted-foreground">{a.readingMinutes} min</p>
                </div>
                <h2 className="mt-3 font-serif-display text-[1.3rem] leading-snug tracking-tight">
                  <Link to={`/insights/${a.slug}`} className="hover:text-violet">
                    {a.title}
                  </Link>
                </h2>
                {a.subtitle && (
                  <p className="mt-1 text-sm text-muted-foreground">{a.subtitle}</p>
                )}
                <p className="mt-3 line-clamp-3 flex-1 text-[13px] leading-relaxed text-muted-foreground">
                  {a.body.replace(/\n+/g, " ").slice(0, 240)}
                </p>
                <p className="mt-4 text-[11px] text-muted-foreground">
                  {a.authorName} · {formatDate(a.publishedAt, false)}
                </p>
                <Link
                  to={`/insights/${a.slug}`}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet"
                >
                  Read commentary
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </article>
            ))}
          </div>
        )}

        <div className="mt-12 rounded-xl border border-border/70 bg-card p-6">
          <p className="eyebrow text-violet-soft">Editorial distinction</p>
          <h2 className="mt-2 font-serif-display text-2xl tracking-tight">
            Commentary is not a research publication.
          </h2>
          <Prose
            className="mt-3 max-w-3xl"
            text={`Commentary argues a position in public, quickly. Research publications present method, evidence and findings, and are reviewed before release.

Every commentary piece names its author, its review path and its publication date. Where a piece is later corrected, the correction is recorded on the article itself.`}
          />
          <Link
            to="/policies/editorial-policy"
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet"
          >
            Read the editorial policy
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>
    </PageShell>
  );
}
