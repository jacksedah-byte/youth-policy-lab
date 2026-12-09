import { useState } from "react";
import { Link, useParams } from "react-router";
import { useQuery } from "convex/react";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileText,
  Link2,
  Share2,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { PROGRAMME_BY_SLUG, CLUSTER_BY_ID } from "@/lib/institution";
import {
  Chip,
  PublicationCard,
  formatDate,
  Prose,
  StatusPill,
} from "@/components/institutional/Kit";
import NotFound from "./NotFound";

function citationApa(record: {
  authors: string[];
  publishedAt?: number;
  title: string;
  subtitle?: string;
}) {
  const year = record.publishedAt ? new Date(record.publishedAt).getFullYear() : "n.d.";
  const authors = record.authors.length ? record.authors.join(", ") : "Kenya Policy & Governance Lab";
  return `${authors} (${year}). ${record.title}${record.subtitle ? `: ${record.subtitle}` : ""}. Kenya Policy & Governance Lab.`;
}

function citationChicago(record: { authors: string[]; title: string; publishedAt?: number }) {
  const year = record.publishedAt ? new Date(record.publishedAt).getFullYear() : "n.d.";
  const authors = record.authors.length ? record.authors.join(", ") : "Kenya Policy & Governance Lab";
  return `${authors}. “${record.title}.” Kenya Policy & Governance Lab, ${year}.`;
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="rounded-lg border border-border/70 bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow text-violet-soft">{label}</p>
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet"
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed break-words text-foreground/80">{value}</p>
    </div>
  );
}

export default function PublicationDetail() {
  const { slug = "" } = useParams();
  const record = useQuery(api.content.getPublication, { slug });
  const related = useQuery(
    api.content.listPublications,
    record?.programmeId
      ? { programmeId: record.programmeId, limit: 4 }
      : { limit: 3 },
  );

  const [shareState, setShareState] = useState("");

  if (record === null) return <NotFound />;
  if (record === undefined) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-muted-foreground">
          Loading the publication…
        </div>
      </PageShell>
    );
  }

  const programme = record.programmeId ? PROGRAMME_BY_SLUG.get(record.programmeId) : undefined;
  const cluster = record.clusterId ? CLUSTER_BY_ID.get(record.clusterId) : undefined;
  const url = typeof window !== "undefined" ? window.location.href : "";
  const others = (related ?? []).filter((r) => r._id !== record._id).slice(0, 3);

  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: record.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShareState("Link copied");
      setTimeout(() => setShareState(""), 1800);
    } catch {
      setShareState("Could not share from this browser");
    }
  };

  return (
    <PageShell>
      <article>
        <header className="border-b border-border/70 bg-card">
          <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
            <Link
              to="/publications"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet hover:text-violet-soft"
            >
              <ArrowLeft className="size-3.5" />
              All publications
            </Link>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <p className="eyebrow text-violet">{record.type}</p>
              {record.status !== "published" && <StatusPill status={record.status} />}
            </div>
            <h1 className="mt-3 font-serif-display text-4xl leading-[1.1] tracking-tight text-foreground sm:text-[2.9rem]">
              {record.title}
            </h1>
            {record.subtitle && (
              <p className="mt-3 text-lg leading-snug text-muted-foreground">{record.subtitle}</p>
            )}
            <dl className="mt-7 grid gap-x-8 gap-y-4 border-t border-border/70 pt-6 sm:grid-cols-2">
              <div>
                <dt className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                  Authors
                </dt>
                <dd className="mt-1 text-sm text-foreground">
                  {record.authors.length ? record.authors.join(", ") : "Lab authorship"}
                </dd>
              </div>
              <div>
                <dt className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                  Published
                </dt>
                <dd className="mt-1 text-sm text-foreground">{formatDate(record.publishedAt)}</dd>
              </div>
              <div>
                <dt className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                  Research programme
                </dt>
                <dd className="mt-1 text-sm text-foreground">
                  {programme ? (
                    <Link to={`/research/${programme.slug}`} className="hover:text-violet">
                      {programme.title}
                    </Link>
                  ) : (
                    "Unassigned"
                  )}
                  {cluster && <span className="block text-xs text-muted-foreground">{cluster.title}</span>}
                </dd>
              </div>
              <div>
                <dt className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                  Geographical scope
                </dt>
                <dd className="mt-1 text-sm text-foreground">
                  {record.countries.length ? record.countries.join(", ") : "Not specified"}
                </dd>
              </div>
            </dl>
            <div className="mt-8 flex flex-wrap gap-2">
              {record.pdfUrl ? (
                <Button asChild className="bg-violet text-paper hover:bg-violet-soft">
                  <a href={record.pdfUrl} target="_blank" rel="noreferrer">
                    <Download className="size-4" />
                    Download PDF
                  </a>
                </Button>
              ) : (
                <Button disabled variant="outline" title="No document has been attached yet">
                  <FileText className="size-4" />
                  Document in preparation
                </Button>
              )}
              <Button variant="outline" onClick={share}>
                <Share2 className="size-4" />
                Share
              </Button>
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    setShareState("Link copied");
                    setTimeout(() => setShareState(""), 1800);
                  } catch {
                    setShareState("Copy is blocked in this browser");
                  }
                }}
              >
                <Link2 className="size-4" />
                Copy link
              </Button>
              {shareState && (
                <span role="status" className="self-center text-xs text-muted-foreground">
                  {shareState}
                </span>
              )}
            </div>
          </div>
        </header>

        <div className="mx-auto grid max-w-4xl gap-10 px-4 py-12 sm:px-6 lg:px-8">
          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">Abstract</h2>
            <Prose text={record.abstract} className="mt-4" />
          </section>

          {record.executiveSummary && (
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Executive summary</h2>
              <Prose text={record.executiveSummary} className="mt-4" />
            </section>
          )}

          {record.findings.length > 0 && (
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Main findings</h2>
              <ol className="mt-4 space-y-3">
                {record.findings.map((finding, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="num mt-0.5 text-xs font-semibold text-violet">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="text-[15px] leading-relaxed text-foreground/85">{finding}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {record.recommendations.length > 0 && (
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Recommendations</h2>
              <ul className="mt-4 space-y-3">
                {record.recommendations.map((rec, i) => (
                  <li key={i} className="rounded-lg border border-border/70 bg-card p-4">
                    <p className="text-[15px] leading-relaxed text-foreground/85">{rec}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {record.methodology && (
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Methodology</h2>
              <Prose text={record.methodology} className="mt-4" />
            </section>
          )}

          {record.references.length > 0 && (
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">References</h2>
              <ul className="mt-4 space-y-2">
                {record.references.map((ref, i) => (
                  <li key={i} className="text-[13px] leading-relaxed text-muted-foreground">
                    {ref}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {record.keywords.length > 0 && (
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Keywords</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {record.keywords.map((k) => (
                  <Chip key={k}>{k}</Chip>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">How to cite</h2>
            <div className="mt-4 grid gap-3">
              <CopyRow label="APA" value={citationApa(record)} />
              <CopyRow label="Chicago" value={citationChicago(record)} />
            </div>
          </section>

          {others.length > 0 && (
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Related publications</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {others.map((p) => (
                  <PublicationCard key={p._id} publication={p} />
                ))}
              </div>
            </section>
          )}

          {programme && (
            <section className="rounded-xl border border-border/70 bg-card p-6">
              <p className="eyebrow text-violet-soft">Research programme</p>
              <h2 className="mt-2 font-serif-display text-2xl tracking-tight">{programme.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{programme.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild variant="outline">
                  <Link to={`/research/${programme.slug}`}>Open the programme</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/contact?category=Research%20enquiry">Enquire about this research</Link>
                </Button>
              </div>
            </section>
          )}
        </div>
      </article>
    </PageShell>
  );
}
