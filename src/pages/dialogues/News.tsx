import { useState } from "react";
import { Link, useParams } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { KpdIntro, KpdSection, KpdShell, kpdButtonPrimary } from "@/components/dialogues/KpdShell";
import { EmptyState, NewsletterPanel, Pill, useThemeContent } from "@/components/dialogues/KpdBits";
import { ARTICLE_CATEGORIES } from "@/lib/dialogues/content";

export default function DialoguesNews() {
  const articles = useQuery(api.dialogues.articles, {}) ?? [];
  const [category, setCategory] = useState("all");
  const filtered = articles.filter((a) => (category === "all" ? true : a.category === category));

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="News and insights"
        title="Announcements, perspectives and the record."
        lede="Programme releases, confirmed contributor announcements, policy perspectives and institutional updates from the Kenya Policy Dialogues secretariat."
      />

      <KpdSection tone="paper">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`border px-3 py-1.5 text-[11.5px] ${category === "all" ? "border-[#1A8F52] bg-[#1A8F52] text-white" : "border-[#172C42]/15 bg-white text-[#172C42]/60"}`}
          >
            All updates
          </button>
          {ARTICLE_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`border px-3 py-1.5 text-[11.5px] ${category === c ? "border-[#1A8F52] bg-[#1A8F52] text-white" : "border-[#172C42]/15 bg-white text-[#172C42]/60 hover:border-[#1A8F52]/40"}`}
            >
              {c}
            </button>
          ))}
        </div>

        {filtered.length > 0 ? (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((a) => (
              <Link
                key={a._id}
                to={`/dialogues/news/${a.slug}`}
                className="group flex flex-col border border-[#172C42]/12 bg-white transition-colors hover:border-[#1A8F52]/40"
              >
                {a.imageUrl && <img src={a.imageUrl} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" />}
                <div className="flex flex-1 flex-col p-5">
                  <Pill>{a.category}</Pill>
                  <p className="kpd-display mt-3 text-[15.5px] leading-snug font-semibold text-[#172C42] group-hover:text-[#1A8F52]">{a.title}</p>
                  {a.subtitle && <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-[#172C42]/60">{a.subtitle}</p>}
                  <div className="mt-auto flex items-center justify-between pt-4 text-[11px] text-[#172C42]/40">
                    <span>{a.author}</span>
                    <span>{new Date(a.publishedAt ?? a.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-7">
            <EmptyState
              title="No update has been published yet."
              body="Announcements appear here once the secretariat publishes them. Date, venue and contributor information is never announced before approval."
            />
          </div>
        )}
      </KpdSection>

      <KpdSection tone="sand">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">Stay Part of the Conversation</p>
            <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold text-[#172C42]">Get updates as they are published.</h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[#172C42]/65">
              No invented announcements: the list is used only when there is confirmed information to share.
            </p>
          </div>
          <div className="border border-[#172C42]/12 bg-[#FAF6F0] p-6">
            <NewsletterPanel tone="light" />
          </div>
        </div>
      </KpdSection>
    </KpdShell>
  );
}

export function DialogueArticle() {
  const { slug = "" } = useParams();
  const article = useQuery(api.dialogues.article, { slug });
  const themes = useThemeContent();

  if (article === undefined) {
    return (
      <KpdShell>
        <KpdSection tone="paper">
          <p className="text-[13px] text-[#172C42]/50">Loading update…</p>
        </KpdSection>
      </KpdShell>
    );
  }

  if (!article) {
    return (
      <KpdShell>
        <KpdIntro eyebrow="News and insights" title="This update is not published." lede="It may have been retracted, unpublished, or the link is incorrect." />
        <KpdSection tone="paper">
          <Link to="/dialogues/news" className={kpdButtonPrimary}>
            <ArrowLeft className="size-4" /> All updates
          </Link>
        </KpdSection>
      </KpdShell>
    );
  }

  const theme = themes.find((t) => t.slug === article.themeSlug);

  return (
    <KpdShell>
      <KpdIntro
        eyebrow={article.category}
        title={article.title}
        lede={article.subtitle}
        meta={
          <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-[#FAF6F0]/60">
            <span>{article.author}</span>
            <span aria-hidden>·</span>
            <span>
              {new Date(article.publishedAt ?? article.updatedAt).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
            {theme && (
              <>
                <span aria-hidden>·</span>
                <Link to={`/dialogues/themes/${theme.slug}`} className="text-[#33CC7A]">
                  Track {theme.track}: {theme.shortTitle}
                </Link>
              </>
            )}
          </div>
        }
      />
      <KpdSection tone="paper">
        <div className="mx-auto max-w-3xl">
          {article.imageUrl && <img src={article.imageUrl} alt="" className="mb-8 w-full border border-[#172C42]/10 object-cover" />}
          <div className="space-y-4 text-[15px] leading-[1.75] text-[#172C42]/85">
            {article.body.split("\n").filter(Boolean).map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#172C42]/10 pt-5">
            <Link to="/dialogues/news" className="kpd-display inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1A8F52] uppercase">
              <ArrowLeft className="size-3" /> All updates
            </Link>
            <Link to="/dialogues/register" className="kpd-display inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#172C42] uppercase">
              Register interest <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>
      </KpdSection>
    </KpdShell>
  );
}
