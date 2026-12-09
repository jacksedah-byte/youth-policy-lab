import { Link, useParams } from "react-router";
import { ArrowLeft, Download } from "lucide-react";
import { PageShell } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { INSTITUTIONAL_DOCUMENTS, POLICIES, POLICY_BY_SLUG } from "@/lib/policies";
import { Prose } from "@/components/institutional/Kit";

export default function InstitutionalPolicy() {
  const { slug = "" } = useParams();
  const policy = POLICY_BY_SLUG.get(slug);

  if (!policy) {
    return (
      <PageShell>
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="eyebrow text-violet">Institutional policies</p>
          <h1 className="mt-2 font-serif-display text-3xl tracking-tight">
            That policy page is not published.
          </h1>
          <ul className="mt-6 divide-y divide-border/70">
            {POLICIES.map((p) => (
              <li key={p.slug} className="py-3">
                <Link to={`/policies/${p.slug}`} className="text-sm font-medium text-violet">
                  {p.title}
                </Link>
                <p className="text-xs text-muted-foreground">{p.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to="/about"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet"
        >
          <ArrowLeft className="size-3.5" />
          About the Lab
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_240px]">
          <article>
            <p className="eyebrow text-violet">Institutional policy</p>
            <h1 className="mt-2 font-serif-display text-4xl leading-tight tracking-tight">
              {policy.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              {policy.summary}
            </p>
            <p className="num mt-3 text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
              Revised {policy.updated}
            </p>

            <div className="mt-8 space-y-8">
              {policy.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="font-serif-display text-2xl tracking-tight">
                    {section.heading}
                  </h2>
                  <Prose text={section.paragraphs.join("\n\n")} className="mt-3" />
                </section>
              ))}
            </div>

            {policy.slug === "governance" && (
              <section className="mt-10">
                <h2 className="font-serif-display text-2xl tracking-tight">
                  Institutional documents
                </h2>
                <ul className="mt-4 divide-y divide-border/70">
                  {INSTITUTIONAL_DOCUMENTS.map((doc) => (
                    <li key={doc.title} className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <div>
                        <p className="text-sm font-medium">{doc.title}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {doc.category} · {doc.status}
                        </p>
                      </div>
                      {doc.href ? (
                        <Button asChild variant="outline" size="sm">
                          <Link to={doc.href}>
                            <Download className="size-3.5" />
                            Open
                          </Link>
                        </Button>
                      ) : (
                        <span className="text-[11px] text-muted-foreground">
                          Not yet published
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                  Only approved documents are published. Documents marked in preparation have not
                  been adopted by the Lab.
                </p>
              </section>
            )}
          </article>

          <aside className="space-y-2 lg:border-l lg:border-border/70 lg:pl-6">
            <p className="eyebrow text-violet-soft">All policies</p>
            <nav aria-label="Institutional policies" className="mt-2 space-y-1.5">
              {POLICIES.map((p) => (
                <Link
                  key={p.slug}
                  to={`/policies/${p.slug}`}
                  className={
                    p.slug === policy.slug
                      ? "block text-[13px] font-semibold text-violet"
                      : "block text-[13px] text-muted-foreground hover:text-violet"
                  }
                >
                  {p.title}
                </Link>
              ))}
            </nav>
            <div className="mt-6 rounded-lg border border-dashed border-border p-4">
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Questions about a policy go through the{" "}
                <Link to="/contact?category=General%20enquiry" className="underline">
                  contact form
                </Link>
                .
              </p>
            </div>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
