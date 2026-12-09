import { type ReactNode, useState } from "react";
import { Link } from "react-router";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Check, Loader2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { PROGRAMME_BY_SLUG, CLUSTER_BY_ID, programmeTitle } from "@/lib/institution";

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

export function formatDate(ms: number | undefined, withDay = true): string {
  if (!ms) return "Date to be confirmed";
  return new Date(ms).toLocaleDateString("en-GB", {
    day: withDay ? "numeric" : undefined,
    month: "long",
    year: "numeric",
  });
}

export function formatDateTime(ms: number | undefined): string {
  if (!ms) return "Date to be confirmed";
  return new Date(ms).toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function toDateInput(ms: number | undefined): string {
  if (!ms) return "";
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromDateInput(value: string): number | undefined {
  if (!value) return undefined;
  const parsed = new Date(`${value}T09:00:00`).getTime();
  return Number.isNaN(parsed) ? undefined : parsed;
}

export function titleCase(value: string): string {
  return value
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/* ------------------------------------------------------------------ */
/* Editorial building blocks                                           */
/* ------------------------------------------------------------------ */

export function SectionHead({
  eyebrow,
  title,
  lede,
  href,
  linkLabel,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="eyebrow text-violet">{eyebrow}</p>
        <h2 className="mt-3 font-serif-display text-3xl leading-tight tracking-tight text-foreground sm:text-[2.1rem]">
          {title}
        </h2>
        {lede && (
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{lede}</p>
        )}
      </div>
      {href && linkLabel && (
        <Link
          to={href}
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-violet hover:text-violet-soft"
        >
          {linkLabel}
          <ArrowRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

const STATUS_TONES: Record<string, string> = {
  published: "bg-forest/10 text-forest ring-forest/25",
  active: "bg-forest/10 text-forest ring-forest/25",
  confirmed: "bg-forest/10 text-forest ring-forest/25",
  open: "bg-forest/10 text-forest ring-forest/25",
  approved: "bg-forest/10 text-forest ring-forest/25",
  completed: "bg-muted text-muted-foreground ring-border",
  archived: "bg-muted text-muted-foreground ring-border",
  cancelled: "bg-muted text-muted-foreground ring-border",
  closed: "bg-muted text-muted-foreground ring-border",
  draft: "bg-sand/30 text-[#6b5b34] ring-sand/60",
  proposed: "bg-sand/30 text-[#6b5b34] ring-sand/60",
  development: "bg-violet/10 text-violet ring-violet/25",
  review: "bg-violet/10 text-violet ring-violet/25",
  factcheck: "bg-violet/10 text-violet ring-violet/25",
  screening: "bg-violet/10 text-violet ring-violet/25",
  shortlisted: "bg-violet/10 text-violet ring-violet/25",
  interview: "bg-violet/10 text-violet ring-violet/25",
  received: "bg-muted text-muted-foreground ring-border",
  new: "bg-sand/30 text-[#6b5b34] ring-sand/60",
  "in-progress": "bg-violet/10 text-violet ring-violet/25",
  reviewing: "bg-violet/10 text-violet ring-violet/25",
  answered: "bg-forest/10 text-forest ring-forest/25",
  accepted: "bg-forest/10 text-forest ring-forest/25",
  registered: "bg-forest/10 text-forest ring-forest/25",
  waitlisted: "bg-sand/30 text-[#6b5b34] ring-sand/60",
  offered: "bg-forest/10 text-forest ring-forest/25",
  declined: "bg-destructive/10 text-destructive ring-destructive/25",
  pending: "bg-sand/30 text-[#6b5b34] ring-sand/60",
};

export function StatusPill({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide uppercase ring-1 ring-inset",
        STATUS_TONES[status] ?? "bg-muted text-muted-foreground ring-border",
        className,
      )}
    >
      {titleCase(status)}
    </span>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
      {children}
    </span>
  );
}

export function Callout({
  title,
  children,
  tone = "violet",
}: {
  title: string;
  children: ReactNode;
  tone?: "violet" | "sand";
}) {
  return (
    <div
      className={cn(
        "rounded-xl border p-5",
        tone === "sand"
          ? "border-sand/60 bg-sand/15"
          : "border-violet/20 bg-violet/[0.04]",
      )}
    >
      <p className="text-sm font-semibold tracking-tight text-foreground">{title}</p>
      <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

export function DevelopmentNotice({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="thin-frame rounded-xl bg-card p-6">
      <p className="eyebrow text-violet-soft">Development state</p>
      <p className="mt-2 font-serif-display text-xl leading-snug text-foreground">{title}</p>
      <div className="mt-2 text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

export function EmptyList({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
      <p className="text-sm font-semibold tracking-tight text-foreground">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}

export function Prose({ text, className }: { text: string; className?: string }) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <div className={cn("space-y-4", className)}>
      {paragraphs.map((p, i) => (
        <p key={i} className="text-[15px] leading-[1.75] text-foreground/85">
          {p}
        </p>
      ))}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  required,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-[13px] font-medium">
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {hint && <p className="text-[11px] leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Native select styled to match the design system, with a real label. */
export interface SelectOption {
  value: string;
  label: string;
}

export function SelectInput({
  id,
  value,
  onChange,
  options,
  placeholder,
  required,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<string | SelectOption>;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <select
      id={id}
      value={value}
      required={required}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((option) => {
        const normalised = typeof option === "string" ? { value: option, label: option } : option;
        return (
          <option key={normalised.value} value={normalised.value}>
            {normalised.label}
          </option>
        );
      })}
    </select>
  );
}

/* ------------------------------------------------------------------ */
/* Publication card                                                    */
/* ------------------------------------------------------------------ */

export interface PublicationSummary {
  _id: string;
  slug: string;
  title: string;
  subtitle?: string;
  abstract: string;
  type: string;
  authors: string[];
  programmeId?: string;
  clusterId?: string;
  countries: string[];
  publishedAt?: number;
  featured: boolean;
}

export function PublicationCard({ publication }: { publication: PublicationSummary }) {
  const programme = publication.programmeId
    ? PROGRAMME_BY_SLUG.get(publication.programmeId)
    : undefined;
  return (
    <article className="thin-frame group flex flex-col rounded-xl bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-24px_rgba(17,19,21,0.45)]">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow text-violet">{publication.type}</p>
        <p className="num text-[11px] text-muted-foreground">
          {formatDate(publication.publishedAt, false)}
        </p>
      </div>
      <h3 className="mt-3 font-serif-display text-[1.35rem] leading-snug tracking-tight text-foreground">
        <Link to={`/publications/${publication.slug}`} className="hover:text-violet">
          {publication.title}
        </Link>
      </h3>
      {publication.subtitle && (
        <p className="mt-1 text-sm text-muted-foreground">{publication.subtitle}</p>
      )}
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-muted-foreground">
        {publication.abstract}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
        <span className="font-medium text-foreground/80">
          {publication.authors.length ? publication.authors.join(", ") : "Lab authorship"}
        </span>
        {programme && <span>· {programme.title}</span>}
      </div>
      <Link
        to={`/publications/${publication.slug}`}
        className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet"
      >
        Read the publication
        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
      </Link>
    </article>
  );
}

/** Compact programme label used in listings. */
export function programmeLabel(programmeId: string | undefined): string {
  return programmeTitle(programmeId);
}

export function clusterLabel(clusterId: string | undefined): string {
  return clusterId ? (CLUSTER_BY_ID.get(clusterId)?.title ?? clusterId) : "Unassigned cluster";
}

/* ------------------------------------------------------------------ */
/* Newsletter form                                                     */
/* ------------------------------------------------------------------ */

export function NewsletterForm({
  source,
  variant = "dark",
}: {
  source: string;
  variant?: "dark" | "light";
}) {
  const subscribe = useMutation(api.engage.subscribe);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setState("error");
      setMessage("Please confirm consent before subscribing.");
      return;
    }
    setState("sending");
    setMessage("");
    try {
      const result = await subscribe({ email, name: name || undefined, source });
      setState("done");
      setMessage(
        result.status === "already-subscribed"
          ? "This address is already on the list."
          : result.status === "resubscribed"
            ? "Your subscription is active again."
            : "Subscribed. You will receive the Lab's research updates.",
      );
      setEmail("");
      setName("");
      setConsent(false);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Subscription failed. Try again.");
    }
  };

  const dark = variant === "dark";

  return (
    <form onSubmit={submit} className="space-y-2.5" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name (optional)"
          aria-label="Name"
          className={dark ? "border-white/20 bg-white/5 text-paper placeholder:text-paper/40" : ""}
        />
        <Input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          aria-label="Email address"
          className={dark ? "border-white/20 bg-white/5 text-paper placeholder:text-paper/40" : ""}
        />
        <Button
          type="submit"
          disabled={state === "sending"}
          className="shrink-0 bg-violet text-paper hover:bg-violet-soft"
        >
          {state === "sending" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Mail className="size-4" />
          )}
          Subscribe
        </Button>
      </div>
      <label
        className={cn(
          "flex items-start gap-2 text-[11px] leading-relaxed",
          dark ? "text-paper/60" : "text-muted-foreground",
        )}
      >
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 size-3.5 accent-violet"
        />
        <span>
          I consent to receive research updates from the Lab. I can unsubscribe at any time.
          See the{" "}
          <Link to="/policies/privacy" className="underline">
            privacy notice
          </Link>
          .
        </span>
      </label>
      {message && (
        <p
          role="status"
          className={cn(
            "flex items-center gap-1.5 text-xs",
            state === "error" ? "text-red-400" : dark ? "text-sand" : "text-forest",
          )}
        >
          {state === "done" && <Check className="size-3.5" />}
          {message}
        </p>
      )}
    </form>
  );
}

/** Download an array of records as CSV, without a backend round-trip. */
export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (value: unknown) => {
    const text = value === null || value === undefined ? "" : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };
  const csv = [
    headers.join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
