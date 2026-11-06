import { Link, useParams } from "react-router";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { ArrowLeft, Clock, Loader2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { EASE, fadeUp } from "@/lib/motion";

interface PageSection {
  id: string;
  type: string;
  eyebrow?: string;
  heading?: string;
  body?: string;
  imageUrl?: string;
  items?: string[];
}

function Paragraphs({ body, light = false }: { body?: string; light?: boolean }) {
  if (!body) return null;
  const lines = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <>
      {lines.map((p, i) => (
        <p
          key={i}
          className={
            light
              ? "mt-4 text-base leading-relaxed text-paper/70"
              : "mt-4 text-base leading-relaxed text-muted-foreground"
          }
        >
          {p}
        </p>
      ))}
    </>
  );
}

function SectionBlock({ section, index }: { section: PageSection; index: number }) {
  const image = section.imageUrl ? (
    <figure className="thin-frame grain overflow-hidden rounded-xl bg-card">
      <img
        src={section.imageUrl}
        alt={section.heading ?? ""}
        className="h-full w-full object-cover"
        loading="lazy"
      />
      {section.heading && section.type === "image" && (
        <figcaption className="border-t border-border/70 px-4 py-2.5 text-[11px] text-muted-foreground">
          {section.heading}
        </figcaption>
      )}
    </figure>
  ) : null;

  if (section.type === "image") {
    return (
      <motion.section {...fadeUp} className="mt-12 first:mt-0">
        {image ?? (
          <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
            No image attached to this section yet.
          </div>
        )}
      </motion.section>
    );
  }

  if (section.type === "quote") {
    return (
      <motion.section {...fadeUp} className="mt-12 first:mt-0">
        <blockquote className="border-l-2 border-violet pl-6">
          <p className="font-serif-display text-2xl leading-snug tracking-tight sm:text-3xl">
            {section.body ?? section.heading ?? ""}
          </p>
          {section.heading && section.body && (
            <footer className="num mt-4 text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
              {section.heading}
            </footer>
          )}
        </blockquote>
      </motion.section>
    );
  }

  if (section.type === "list") {
    const items = (section.items ?? []).filter(Boolean);
    return (
      <motion.section {...fadeUp} className="mt-12 first:mt-0">
        {section.eyebrow && <p className="eyebrow text-violet">{section.eyebrow}</p>}
        {section.heading && (
          <h2 className="mt-2 font-serif-display text-2xl leading-snug tracking-tight sm:text-3xl">
            {section.heading}
          </h2>
        )}
        <Paragraphs body={section.body} />
        {items.length > 0 && (
          <ul className="mt-6 grid gap-3">
            {items.map((item, i) => (
              <li
                key={`${section.id}-${i}`}
                className="thin-frame flex items-start gap-4 rounded-lg bg-card px-4 py-3"
              >
                <span className="num mt-0.5 text-[11px] font-semibold text-violet">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm leading-relaxed text-foreground">{item}</span>
              </li>
            ))}
          </ul>
        )}
      </motion.section>
    );
  }

  if (section.type === "split") {
    const reverse = index % 2 === 1;
    return (
      <motion.section
        {...fadeUp}
        className="mt-12 grid items-center gap-8 first:mt-0 md:grid-cols-2"
      >
        <div className={reverse ? "md:order-2" : undefined}>
          {section.eyebrow && <p className="eyebrow text-violet">{section.eyebrow}</p>}
          {section.heading && (
            <h2 className="mt-2 font-serif-display text-2xl leading-snug tracking-tight sm:text-3xl">
              {section.heading}
            </h2>
          )}
          <Paragraphs body={section.body} />
        </div>
        <div className={reverse ? "md:order-1" : undefined}>
          {image ?? (
            <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center text-sm text-muted-foreground">
              No image attached.
            </div>
          )}
        </div>
      </motion.section>
    );
  }

  // Default: text section
  return (
    <motion.section {...fadeUp} className="mt-12 max-w-3xl first:mt-0">
      {section.eyebrow && <p className="eyebrow text-violet">{section.eyebrow}</p>}
      {section.heading && (
        <h2 className="mt-2 font-serif-display text-2xl leading-snug tracking-tight sm:text-3xl">
          {section.heading}
        </h2>
      )}
      <Paragraphs body={section.body} />
      {image && <div className="mt-6">{image}</div>}
    </motion.section>
  );
}

export default function DynamicPage() {
  const { slug = "" } = useParams();
  const page = useQuery(api.cms.pageBySlug, { slug });

  if (page === undefined) {
    return (
      <PageShell>
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-violet" />
        </div>
      </PageShell>
    );
  }

  if (page === null) {
    return (
      <PageShell>
        <div className="mx-auto flex min-h-[55vh] max-w-xl flex-col items-center justify-center px-6 text-center">
          <p className="eyebrow text-violet">Not found</p>
          <h1 className="mt-3 font-serif-display text-3xl tracking-tight sm:text-4xl">
            This page is not published.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            The page may have been renamed in the studio, or it has not been published yet.
          </p>
          <Button asChild className="mt-6 bg-forest text-paper hover:bg-forest-deep">
            <Link to="/">
              <ArrowLeft className="size-4" />
              Back to the Lab
            </Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  const sections = (page.sections ?? []) as PageSection[];

  return (
    <PageShell>
      <header className="relative overflow-hidden border-b border-border/70 bg-card">
        <div className="hairline-grid absolute inset-0 opacity-50" aria-hidden />
        <motion.div
          aria-hidden
          animate={{ opacity: [0.16, 0.26, 0.16] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-40 right-[-10%] size-[460px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, color-mix(in srgb, var(--violet) 42%, transparent), transparent)",
          }}
        />
        <div className="relative mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE }}
          >
            <p className="eyebrow text-violet">{page.eyebrow || "The Lab"}</p>
            <h1 className="mt-3 max-w-3xl font-serif-display text-4xl leading-[1.08] tracking-tight text-foreground sm:text-5xl">
              {page.title}
            </h1>
            {page.lede && (
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                {page.lede}
              </p>
            )}
            <p className="num mt-7 flex items-center gap-1.5 text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              <Clock className="size-3" />
              Updated {new Date(page.updatedAt).toLocaleDateString()}
            </p>
          </motion.div>

          {!page.published && (
            <div className="mt-6 rounded-lg border border-violet/30 bg-violet/5 px-4 py-2.5 text-[12px] text-violet">
              Draft preview — this page is visible only to signed-in studio editors until it is
              published.
            </div>
          )}
        </div>
      </header>

      <article className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        {sections.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            This page has no sections yet. Add them in the content studio.
          </p>
        ) : (
          sections.map((section, i) => (
            <SectionBlock key={section.id} section={section} index={i} />
          ))
        )}
      </article>
    </PageShell>
  );
}
