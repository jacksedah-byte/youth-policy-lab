import { useState } from "react";
import { Link, useParams } from "react-router";
import { useQuery } from "convex/react";
import { ArrowLeft, Clock, Share2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { Chip, Prose, StatusPill, formatDate } from "@/components/institutional/Kit";
import NotFound from "./NotFound";

export default function InsightDetail() {
  const { slug = "" } = useParams();
  const article = useQuery(api.content.getArticle, { slug });
  const related = useQuery(
    api.content.listArticles,
    article ? { category: article.category, limit: 3 } : { limit: 3 },
  );
  const [message, setMessage] = useState("");

  if (article === null) return <NotFound />;
  if (article === undefined) {
    return (
      <PageShell>
        <p className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-muted-foreground">
          Loading commentary…
        </p>
      </PageShell>
    );
  }

  const others = (related ?? []).filter((a) => a._id !== article._id).slice(0, 2);

  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to="/insights"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet hover:text-violet-soft"
        >
          <ArrowLeft className="size-3.5" />
          All commentary
        </Link>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <p className="eyebrow text-violet">{article.category}</p>
          {article.status !== "published" && <StatusPill status={article.status} />}
        </div>
        <h1 className="mt-3 font-serif-display text-4xl leading-[1.1] tracking-tight sm:text-[2.75rem]">
          {article.title}
        </h1>
        {article.subtitle && (
          <p className="mt-3 text-lg leading-snug text-muted-foreground">{article.subtitle}</p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-border/70 py-4 text-[13px] text-muted-foreground">
          <span className="font-medium text-foreground">{article.authorName}</span>
          {article.authorRole && <span>{article.authorRole}</span>}
          <span>{formatDate(article.publishedAt)}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" />
            {article.readingMinutes} min read
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href);
                setMessage("Link copied");
                setTimeout(() => setMessage(""), 1800);
              } catch {
                setMessage("Copy is blocked in this browser");
              }
            }}
          >
            <Share2 className="size-4" />
            Share
          </Button>
        </div>
        {message && (
          <p role="status" className="mt-2 text-xs text-muted-foreground">
            {message}
          </p>
        )}

        <div className="mt-8">
          <Prose text={article.body} />
        </div>

        {article.references.length > 0 && (
          <section className="mt-10 border-t border-border/70 pt-6">
            <h2 className="font-serif-display text-xl tracking-tight">Sources and references</h2>
            <ul className="mt-3 space-y-2">
              {article.references.map((ref, i) => (
                <li key={i} className="text-[13px] leading-relaxed text-muted-foreground">
                  {ref}
                </li>
              ))}
            </ul>
          </section>
        )}

        {article.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-1.5">
            {article.tags.map((tag) => (
              <Chip key={tag}>{tag}</Chip>
            ))}
          </div>
        )}

        <div className="mt-10 rounded-xl border border-border/70 bg-card p-5 text-sm leading-relaxed text-muted-foreground">
          This is editorial commentary, not a research publication. Views are the author's. The Lab
          publishes corrections on the article itself. Read the{" "}
          <Link to="/policies/editorial-policy" className="underline">
            editorial policy
          </Link>
          .
        </div>

        {others.length > 0 && (
          <section className="mt-10">
            <h2 className="font-serif-display text-2xl tracking-tight">Related commentary</h2>
            <ul className="mt-3 divide-y divide-border/70">
              {others.map((a) => (
                <li key={a._id} className="py-3">
                  <Link to={`/insights/${a.slug}`} className="group block">
                    <p className="text-[15px] font-medium tracking-tight group-hover:text-violet">
                      {a.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {a.authorName} · {formatDate(a.publishedAt, false)}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </PageShell>
  );
}
