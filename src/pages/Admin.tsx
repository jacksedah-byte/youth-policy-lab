import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery } from "convex/react";
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardList,
  Download,
  FileText,
  Handshake,
  Inbox,
  Layers,
  Loader2,
  Mail,
  Newspaper,
  ScrollText,
  Shield,
  Trash2,
  Users2,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  PUBLICATION_TYPES,
  PROGRAMMES,
  CLUSTERS,
  EVENT_CATEGORIES,
  OPPORTUNITY_TYPES,
  ORGANISATION_TYPES,
} from "@/lib/institution";
import {
  Field,
  SelectInput,
  StatusPill,
  downloadCsv,
  formatDate,
  fromDateInput,
  toDateInput,
  titleCase,
} from "@/components/institutional/Kit";
import { cn } from "@/lib/utils";

type ModuleId =
  | "overview"
  | "publications"
  | "articles"
  | "people"
  | "projects"
  | "events"
  | "opportunities"
  | "applications"
  | "enquiries"
  | "partners"
  | "policy"
  | "subscribers"
  | "audit"
  | "users";

const MODULES: Array<{
  id: ModuleId;
  label: string;
  icon: typeof BookOpen;
  permission: string;
}> = [
  { id: "overview", label: "Overview", icon: BarChart3, permission: "" },
  { id: "publications", label: "Publications", icon: BookOpen, permission: "publications.manage" },
  { id: "articles", label: "Commentary", icon: Newspaper, permission: "articles.manage" },
  { id: "people", label: "People", icon: Users2, permission: "people.manage" },
  { id: "projects", label: "Projects", icon: Layers, permission: "projects.manage" },
  { id: "events", label: "Events", icon: CalendarDays, permission: "events.manage" },
  { id: "opportunities", label: "Opportunities", icon: ClipboardList, permission: "opportunities.manage" },
  { id: "applications", label: "Applications", icon: FileText, permission: "applications.manage" },
  { id: "enquiries", label: "Enquiries", icon: Inbox, permission: "enquiries.manage" },
  { id: "partners", label: "Partners", icon: Handshake, permission: "partners.manage" },
  { id: "policy", label: "Policy records", icon: ScrollText, permission: "observatory.manage" },
  { id: "subscribers", label: "Subscribers", icon: Mail, permission: "subscribers.view" },
  { id: "audit", label: "Activity log", icon: Shield, permission: "audit.view" },
  { id: "users", label: "Access", icon: Users2, permission: "users.manage" },
];

const splitList = (value: string, separator: "," | "\n" = ",") =>
  value
    .split(separator)
    .map((s) => s.trim())
    .filter(Boolean);

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="thin-frame rounded-xl bg-card p-5">
      <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
      {description && <p className="mt-1 text-xs text-muted-foreground">{description}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="thin-frame rounded-lg bg-card p-4">
      <p className="num text-2xl font-semibold text-foreground">{value}</p>
      <p className="mt-1 text-xs font-medium text-foreground/80">{label}</p>
      {hint && <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function Admin() {
  const access = useQuery(api.content.myAccess, {});
  const overview = useQuery(api.content.adminOverview, {});
  const [module, setModule] = useState<ModuleId>("overview");

  const allowed = useMemo(() => {
    const permissions = access?.permissions ?? [];
    return MODULES.filter((m) => !m.permission || permissions.includes(m.permission));
  }, [access]);

  if (access === undefined) {
    return (
      <PageShell>
        <p className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-muted-foreground">
          Checking your access…
        </p>
      </PageShell>
    );
  }

  if (!access.signedIn || allowed.length <= 1) {
    return (
      <PageShell>
        <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
          <p className="eyebrow text-violet">Administration</p>
          <h1 className="mt-2 font-serif-display text-3xl tracking-tight">
            No administrative role is assigned to this account.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            The administrative interface is restricted by role. Ask a super administrator to assign
            a role to your account. Roles and permissions are enforced on the server.
          </p>
          <Button asChild className="mt-5 bg-violet text-paper hover:bg-violet-soft">
            <Link to="/">Return to the site</Link>
          </Button>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="border-b border-border/70 bg-charcoal text-paper">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <p className="eyebrow text-violet-soft">Institutional administration</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-serif-display text-3xl tracking-tight">Content and operations</h1>
              <p className="mt-1 text-sm text-paper/60">
                Signed in as {access.email ?? "unknown"} · {titleCase(access.role)}
              </p>
            </div>
            <p className="num text-[10px] tracking-[0.16em] text-paper/40 uppercase">
              Server-enforced permissions
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr] lg:px-8">
        <nav aria-label="Administration modules" className="space-y-1">
          {allowed.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setModule(item.id)}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-[13px] font-medium transition-colors",
                module === item.id
                  ? "bg-violet text-paper"
                  : "text-foreground/70 hover:bg-muted",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="min-w-0 space-y-5">
          {module === "overview" && overview && <Overview data={overview} />}
          {module === "publications" && <PublicationsModule />}
          {module === "articles" && <ArticlesModule />}
          {module === "people" && <PeopleModule />}
          {module === "projects" && <ProjectsModule />}
          {module === "events" && <EventsModule />}
          {module === "opportunities" && <OpportunitiesModule />}
          {module === "applications" && <ApplicationsModule />}
          {module === "enquiries" && <EnquiriesModule />}
          {module === "partners" && <PartnersModule />}
          {module === "policy" && <PolicyModule />}
          {module === "subscribers" && <SubscribersModule />}
          {module === "audit" && <AuditModule />}
          {module === "users" && <UsersModule />}
        </div>
      </div>
    </PageShell>
  );
}

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

function Overview({ data }: { data: NonNullable<ReturnType<typeof useOverviewType>> }) {
  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Publications" value={data.publications.published} hint={`${data.publications.drafts} drafts · ${data.publications.awaitingReview} in review`} />
        <Stat label="Commentary" value={data.articles.published} hint={`${data.articles.awaitingReview} awaiting review`} />
        <Stat label="Events" value={data.events.upcoming} hint={`${data.events.registrations} registrations`} />
        <Stat label="Projects" value={data.projects.active} hint={`${data.projects.total} on record`} />
        <Stat label="Open opportunities" value={data.opportunities.open} hint={`${data.opportunities.applications} applications`} />
        <Stat label="Enquiries" value={data.enquiries.newContact} hint={`${data.enquiries.contact} total contact`} />
        <Stat label="Partnership enquiries" value={data.enquiries.newPartnerships} hint={`${data.enquiries.partnerships} total`} />
        <Stat label="Newsletter" value={data.subscribers} hint="active subscribers" />
      </div>
      <Panel title="Editorial workflow" description="Records move through the same approval path. Nothing is public before approval.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Draft", `${data.publications.drafts} publications`],
            ["Internal review", `${data.publications.awaitingReview} publications`],
            ["Approved and published", `${data.publications.published} publications`],
            ["Commentary in review", `${data.articles.awaitingReview} articles`],
            ["Policy records", `${data.policyRecords.published} of ${data.policyRecords.total} published`],
            ["People published", `${data.people.published} of ${data.people.total}`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-border/70 bg-paper p-3">
              <p className="text-xs font-semibold">{label}</p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{value}</p>
            </div>
          ))}
        </div>
      </Panel>
      <Panel title="How access works">
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          Permissions are held per role and checked on every server mutation. Hiding a control in
          this interface does not grant or remove access. The access log records who changed what
          and when.
        </p>
      </Panel>
    </>
  );
}

// Type helper keeps the Overview props aligned with the query result.
function useOverviewType() {
  return useQuery(api.content.adminOverview, {});
}

/* ------------------------------------------------------------------ */
/* Publications                                                        */
/* ------------------------------------------------------------------ */

interface PublicationDraft {
  id?: string;
  title: string;
  subtitle: string;
  abstract: string;
  type: string;
  clusterId: string;
  programmeId: string;
  authors: string;
  countries: string;
  keywords: string;
  executiveSummary: string;
  findings: string;
  recommendations: string;
  methodology: string;
  references: string;
  status: string;
  featured: boolean;
}

const emptyPublication: PublicationDraft = {
  title: "",
  subtitle: "",
  abstract: "",
  type: PUBLICATION_TYPES[0],
  clusterId: "",
  programmeId: "",
  authors: "",
  countries: "Kenya",
  keywords: "",
  executiveSummary: "",
  findings: "",
  recommendations: "",
  methodology: "",
  references: "",
  status: "draft",
  featured: false,
};

function PublicationsModule() {
  const rows = useQuery(api.content.adminPublications, {});
  const save = useMutation(api.content.savePublication);
  const setStatus = useMutation(api.content.setPublicationStatus);
  const remove = useMutation(api.content.deletePublication);
  const generateUploadUrl = useMutation(api.content.generateUploadUrl);
  const attachFile = useMutation(api.content.attachPublicationFile);

  const [draft, setDraft] = useState<PublicationDraft>(emptyPublication);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);

  const set = <K extends keyof PublicationDraft>(key: K, value: PublicationDraft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const result = await save({
        id: draft.id as never,
        title: draft.title,
        subtitle: draft.subtitle || undefined,
        abstract: draft.abstract,
        type: draft.type,
        clusterId: draft.clusterId || undefined,
        programmeId: draft.programmeId || undefined,
        authors: splitList(draft.authors),
        countries: splitList(draft.countries),
        keywords: splitList(draft.keywords),
        executiveSummary: draft.executiveSummary || undefined,
        findings: splitList(draft.findings, "\n"),
        recommendations: splitList(draft.recommendations, "\n"),
        methodology: draft.methodology || undefined,
        references: splitList(draft.references, "\n"),
        featured: draft.featured,
        status: draft.status,
      });
      if (pdfFile) {
        const uploadUrl = await generateUploadUrl({});
        const response = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": pdfFile.type || "application/pdf" },
          body: pdfFile,
        });
        const payload = (await response.json()) as { storageId?: string };
        if (payload.storageId) {
          await attachFile({
            id: result.id as never,
            storageId: payload.storageId as never,
            name: pdfFile.name,
          });
        }
      }
      setMessage("Record saved.");
      setDraft(emptyPublication);
      setPdfFile(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Panel title="New publication" description="Saving a record does not publish it. Submit for review, then publish after approval.">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title" htmlFor="pub-title" required>
              <Input id="pub-title" required value={draft.title} onChange={(e) => set("title", e.target.value)} />
            </Field>
            <Field label="Subtitle" htmlFor="pub-subtitle">
              <Input id="pub-subtitle" value={draft.subtitle} onChange={(e) => set("subtitle", e.target.value)} />
            </Field>
            <Field label="Publication type" htmlFor="pub-type">
              <SelectInput id="pub-type" value={draft.type} onChange={(v) => set("type", v)} options={PUBLICATION_TYPES} />
            </Field>
            <Field label="Status" htmlFor="pub-status">
              <SelectInput
                id="pub-status"
                value={draft.status}
                onChange={(v) => set("status", v)}
                options={["draft", "review", "approved", "published", "archived"]}
              />
            </Field>
            <Field label="Research cluster" htmlFor="pub-cluster">
              <SelectInput
                id="pub-cluster"
                value={draft.clusterId}
                onChange={(v) => set("clusterId", v)}
                options={CLUSTERS.map((c) => ({ value: c.id, label: c.title }))}
                placeholder="Unassigned"
              />
            </Field>
            <Field label="Research programme" htmlFor="pub-prog">
              <SelectInput
                id="pub-prog"
                value={draft.programmeId}
                onChange={(v) => set("programmeId", v)}
                options={PROGRAMMES.filter((p) => !draft.clusterId || p.clusterId === draft.clusterId).map((p) => ({
                  value: p.slug,
                  label: p.title,
                }))}
                placeholder="Unassigned"
              />
            </Field>
            <Field label="Authors (comma separated)" htmlFor="pub-authors">
              <Input id="pub-authors" value={draft.authors} onChange={(e) => set("authors", e.target.value)} />
            </Field>
            <Field label="Countries (comma separated)" htmlFor="pub-countries">
              <Input id="pub-countries" value={draft.countries} onChange={(e) => set("countries", e.target.value)} />
            </Field>
            <Field label="Keywords (comma separated)" htmlFor="pub-keywords">
              <Input id="pub-keywords" value={draft.keywords} onChange={(e) => set("keywords", e.target.value)} />
            </Field>
            <Field label="PDF document" htmlFor="pub-pdf" hint="Uploaded to protected storage; the record links to it.">
              <input
                id="pub-pdf"
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                className="w-full rounded-md border border-dashed border-border px-3 py-2 text-xs"
              />
            </Field>
          </div>
          <Field label="Abstract" htmlFor="pub-abstract" required>
            <Textarea id="pub-abstract" required rows={4} value={draft.abstract} onChange={(e) => set("abstract", e.target.value)} />
          </Field>
          <Field label="Executive summary" htmlFor="pub-summary">
            <Textarea id="pub-summary" rows={3} value={draft.executiveSummary} onChange={(e) => set("executiveSummary", e.target.value)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Findings (one per line)" htmlFor="pub-findings">
              <Textarea id="pub-findings" rows={4} value={draft.findings} onChange={(e) => set("findings", e.target.value)} />
            </Field>
            <Field label="Recommendations (one per line)" htmlFor="pub-recs">
              <Textarea id="pub-recs" rows={4} value={draft.recommendations} onChange={(e) => set("recommendations", e.target.value)} />
            </Field>
          </div>
          <Field label="Methodology" htmlFor="pub-method">
            <Textarea id="pub-method" rows={3} value={draft.methodology} onChange={(e) => set("methodology", e.target.value)} />
          </Field>
          <Field label="References (one per line)" htmlFor="pub-refs">
            <Textarea id="pub-refs" rows={3} value={draft.references} onChange={(e) => set("references", e.target.value)} />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={draft.featured}
                onChange={(e) => set("featured", e.target.checked)}
                className="size-3.5 accent-violet"
              />
              Feature on the library page
            </label>
            <Button type="submit" disabled={busy} className="bg-violet text-paper hover:bg-violet-soft">
              {busy && <Loader2 className="size-4 animate-spin" />}
              Save record
            </Button>
            {message && <span className="text-xs text-muted-foreground">{message}</span>}
          </div>
        </form>
      </Panel>

      <Panel title="Publication records" description="Only published records are visible to the public.">
        {rows === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">No publication records yet.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {rows.map((row) => (
              <li key={row._id} className="py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{row.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {row.type} · updated {formatDate(row.updatedAt, false)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <StatusPill status={row.status} />
                    <select
                      value={row.status}
                      onChange={async (e) => {
                        try {
                          await setStatus({ id: row._id, status: e.target.value });
                        } catch (error) {
                          setMessage(error instanceof Error ? error.message : "Update failed.");
                        }
                      }}
                      className="h-7 rounded border border-input bg-transparent px-1 text-[11px]"
                      aria-label={`Change status for ${row.title}`}
                    >
                      {["draft", "review", "approved", "published", "archived"].map((s) => (
                        <option key={s} value={s}>
                          {titleCase(s)}
                        </option>
                      ))}
                    </select>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Edit ${row.title}`}
                      onClick={() =>
                        setDraft({
                          id: row._id,
                          title: row.title,
                          subtitle: row.subtitle ?? "",
                          abstract: row.abstract,
                          type: row.type,
                          clusterId: row.clusterId ?? "",
                          programmeId: row.programmeId ?? "",
                          authors: row.authors.join(", "),
                          countries: row.countries.join(", "),
                          keywords: row.keywords.join(", "),
                          executiveSummary: row.executiveSummary ?? "",
                          findings: row.findings.join("\n"),
                          recommendations: row.recommendations.join("\n"),
                          methodology: row.methodology ?? "",
                          references: row.references.join("\n"),
                          status: row.status,
                          featured: row.featured,
                        })
                      }
                    >
                      <FileText className="size-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete ${row.title}`}
                      onClick={async () => {
                        if (!window.confirm(`Delete “${row.title}”? This cannot be undone.`)) return;
                        try {
                          await remove({ id: row._id });
                        } catch (error) {
                          setMessage(error instanceof Error ? error.message : "Delete failed.");
                        }
                      }}
                    >
                      <Trash2 className="size-3.5 text-destructive" />
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Commentary                                                          */
/* ------------------------------------------------------------------ */

function ArticlesModule() {
  const rows = useQuery(api.content.adminArticles, {});
  const save = useMutation(api.content.saveArticle);
  const remove = useMutation(api.content.deleteArticle);
  const [form, setForm] = useState({
    id: "",
    title: "",
    subtitle: "",
    authorName: "",
    category: "",
    tags: "",
    body: "",
    references: "",
    status: "draft",
  });
  const [message, setMessage] = useState("");

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    try {
      await save({
        id: (form.id || undefined) as never,
        title: form.title,
        subtitle: form.subtitle || undefined,
        authorName: form.authorName,
        category: form.category,
        tags: splitList(form.tags),
        body: form.body,
        references: splitList(form.references, "\n"),
        status: form.status,
      });
      setForm({ id: "", title: "", subtitle: "", authorName: "", category: "", tags: "", body: "", references: "", status: "draft" });
      setMessage("Commentary saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    }
  };

  return (
    <>
      <Panel title="Commentary editor" description="Draft → editorial review → fact-check → approved → published. Only approvers can publish.">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title" htmlFor="art-title" required>
              <Input id="art-title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="Author name" htmlFor="art-author" required>
              <Input id="art-author" required value={form.authorName} onChange={(e) => setForm({ ...form, authorName: e.target.value })} />
            </Field>
            <Field label="Subtitle" htmlFor="art-sub">
              <Input id="art-sub" value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} />
            </Field>
            <Field label="Category" htmlFor="art-cat">
              <Input id="art-cat" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Technology and AI" />
            </Field>
            <Field label="Tags (comma separated)" htmlFor="art-tags">
              <Input id="art-tags" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
            </Field>
            <Field label="Status" htmlFor="art-status">
              <SelectInput
                id="art-status"
                value={form.status}
                onChange={(v) => setForm({ ...form, status: v })}
                options={["draft", "review", "factcheck", "approved", "published", "archived"]}
              />
            </Field>
          </div>
          <Field label="Body" htmlFor="art-body" required hint="Blank line between paragraphs.">
            <Textarea id="art-body" required rows={8} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} />
          </Field>
          <Field label="Sources (one per line)" htmlFor="art-refs">
            <Textarea id="art-refs" rows={2} value={form.references} onChange={(e) => setForm({ ...form, references: e.target.value })} />
          </Field>
          <Button type="submit" className="bg-violet text-paper hover:bg-violet-soft">
            Save commentary
          </Button>
          {message && <p className="text-xs text-muted-foreground">{message}</p>}
        </form>
      </Panel>

      <Panel title="Commentary records">
        {rows === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">No commentary yet.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {rows.map((row) => (
              <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{row.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {row.authorName} · {row.category}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusPill status={row.status} />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${row.title}`}
                    onClick={async () => {
                      if (!window.confirm(`Delete “${row.title}”?`)) return;
                      await remove({ id: row._id });
                    }}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* People                                                              */
/* ------------------------------------------------------------------ */

function PeopleModule() {
  const rows = useQuery(api.content.adminPeople, {});
  const save = useMutation(api.content.savePerson);
  const remove = useMutation(api.content.deletePerson);
  const [form, setForm] = useState({
    id: "",
    name: "",
    role: "",
    tier: "research",
    bio: "",
    expertise: "",
    interests: "",
    qualifications: "",
    email: "",
    photoUrl: "",
    order: "10",
    published: false,
  });
  const [message, setMessage] = useState("");

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    try {
      await save({
        id: (form.id || undefined) as never,
        name: form.name,
        role: form.role,
        tier: form.tier,
        bio: form.bio,
        expertise: splitList(form.expertise),
        interests: splitList(form.interests),
        qualifications: form.qualifications || undefined,
        email: form.email || undefined,
        photoUrl: form.photoUrl || undefined,
        links: [],
        order: Number(form.order) || 10,
        published: form.published,
      });
      setForm({ id: "", name: "", role: "", tier: "research", bio: "", expertise: "", interests: "", qualifications: "", email: "", photoUrl: "", order: "10", published: false });
      setMessage("Profile saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    }
  };

  return (
    <>
      <Panel title="Add or update a person" description="Publish only confirmed appointments, with the role the person actually holds.">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name" htmlFor="ppl-name" required>
              <Input id="ppl-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label="Role" htmlFor="ppl-role" required>
              <Input id="ppl-role" required value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
            </Field>
            <Field label="Tier" htmlFor="ppl-tier">
              <SelectInput
                id="ppl-tier"
                value={form.tier}
                onChange={(v) => setForm({ ...form, tier: v })}
                options={[
                  { value: "leadership", label: "Leadership" },
                  { value: "research", label: "Research" },
                  { value: "fellows", label: "Fellows" },
                  { value: "advisory", label: "Advisory council" },
                  { value: "contributors", label: "Contributors" },
                ]}
              />
            </Field>
            <Field label="Order (lower appears first)" htmlFor="ppl-order">
              <Input id="ppl-order" value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value })} />
            </Field>
            <Field label="Expertise (comma separated)" htmlFor="ppl-exp">
              <Input id="ppl-exp" value={form.expertise} onChange={(e) => setForm({ ...form, expertise: e.target.value })} />
            </Field>
            <Field label="Research interests (comma separated)" htmlFor="ppl-int">
              <Input id="ppl-int" value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} />
            </Field>
            <Field label="Approved email" htmlFor="ppl-email">
              <Input id="ppl-email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </Field>
            <Field label="Photograph URL" htmlFor="ppl-photo">
              <Input id="ppl-photo" value={form.photoUrl} onChange={(e) => setForm({ ...form, photoUrl: e.target.value })} />
            </Field>
          </div>
          <Field label="Biography" htmlFor="ppl-bio" required>
            <Textarea id="ppl-bio" required rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </Field>
          <Field label="Approved qualifications" htmlFor="ppl-quals">
            <Textarea id="ppl-quals" rows={2} value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} />
          </Field>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="size-3.5 accent-violet"
              />
              Publish profile
            </label>
            <Button type="submit" className="bg-violet text-paper hover:bg-violet-soft">
              Save profile
            </Button>
            {message && <span className="text-xs text-muted-foreground">{message}</span>}
          </div>
        </form>
      </Panel>

      <Panel title="People records">
        {rows === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">No profiles yet.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {rows.map((row) => (
              <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-medium">{row.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {row.role} · {titleCase(row.tier)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusPill status={row.published ? "published" : "draft"} />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${row.name}`}
                    onClick={async () => {
                      if (!window.confirm(`Delete the profile for “${row.name}”?`)) return;
                      await remove({ id: row._id });
                    }}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

function ProjectsModule() {
  const rows = useQuery(api.content.adminProjects, {});
  const save = useMutation(api.content.saveProject);
  const remove = useMutation(api.content.deleteProject);
  const [form, setForm] = useState({
    id: "",
    title: "",
    overview: "",
    question: "",
    objectives: "",
    programmeId: "",
    scope: "Kenya",
    team: "",
    partners: "",
    timeline: "",
    status: "proposed",
    outputs: "",
    contact: "",
    published: false,
  });
  const [message, setMessage] = useState("");

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    try {
      await save({
        id: (form.id || undefined) as never,
        title: form.title,
        overview: form.overview,
        question: form.question || undefined,
        objectives: splitList(form.objectives, "\n"),
        programmeId: form.programmeId || undefined,
        scope: form.scope,
        team: splitList(form.team),
        partners: splitList(form.partners),
        timeline: form.timeline || undefined,
        status: form.status,
        outputs: splitList(form.outputs, "\n"),
        contact: form.contact || undefined,
        published: form.published,
      });
      setForm({ id: "", title: "", overview: "", question: "", objectives: "", programmeId: "", scope: "Kenya", team: "", partners: "", timeline: "", status: "proposed", outputs: "", contact: "", published: false });
      setMessage("Project saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    }
  };

  return (
    <>
      <Panel title="New project record">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title" htmlFor="prj-title" required>
              <Input id="prj-title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="Programme" htmlFor="prj-prog">
              <SelectInput
                id="prj-prog"
                value={form.programmeId}
                onChange={(v) => setForm({ ...form, programmeId: v })}
                options={PROGRAMMES.map((p) => ({ value: p.slug, label: p.title }))}
                placeholder="Unassigned"
              />
            </Field>
            <Field label="Status" htmlFor="prj-status">
              <SelectInput
                id="prj-status"
                value={form.status}
                onChange={(v) => setForm({ ...form, status: v })}
                options={["proposed", "development", "active", "review", "completed", "archived"]}
              />
            </Field>
            <Field label="Scope" htmlFor="prj-scope">
              <Input id="prj-scope" value={form.scope} onChange={(e) => setForm({ ...form, scope: e.target.value })} />
            </Field>
            <Field label="Timeline" htmlFor="prj-time">
              <Input id="prj-time" value={form.timeline} onChange={(e) => setForm({ ...form, timeline: e.target.value })} />
            </Field>
            <Field label="Team (comma separated)" htmlFor="prj-team">
              <Input id="prj-team" value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} />
            </Field>
            <Field label="Partners (comma separated)" htmlFor="prj-partners">
              <Input id="prj-partners" value={form.partners} onChange={(e) => setForm({ ...form, partners: e.target.value })} />
            </Field>
            <Field label="Contact" htmlFor="prj-contact">
              <Input id="prj-contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
            </Field>
          </div>
          <Field label="Overview" htmlFor="prj-overview" required>
            <Textarea id="prj-overview" required rows={3} value={form.overview} onChange={(e) => setForm({ ...form, overview: e.target.value })} />
          </Field>
          <Field label="Research question" htmlFor="prj-q">
            <Textarea id="prj-q" rows={2} value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Objectives (one per line)" htmlFor="prj-obj">
              <Textarea id="prj-obj" rows={3} value={form.objectives} onChange={(e) => setForm({ ...form, objectives: e.target.value })} />
            </Field>
            <Field label="Outputs (one per line)" htmlFor="prj-out">
              <Textarea id="prj-out" rows={3} value={form.outputs} onChange={(e) => setForm({ ...form, outputs: e.target.value })} />
            </Field>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="size-3.5 accent-violet"
              />
              Publish project
            </label>
            <Button type="submit" className="bg-violet text-paper hover:bg-violet-soft">
              Save project
            </Button>
            {message && <span className="text-xs text-muted-foreground">{message}</span>}
          </div>
        </form>
      </Panel>

      <Panel title="Project records">
        {rows === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">No project records yet.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {rows.map((row) => (
              <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-medium">{row.title}</p>
                  <p className="text-[11px] text-muted-foreground">{row.scope}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusPill status={row.status} />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${row.title}`}
                    onClick={async () => {
                      if (!window.confirm(`Delete “${row.title}”?`)) return;
                      await remove({ id: row._id });
                    }}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

function EventsModule() {
  const rows = useQuery(api.content.adminEvents, {});
  const save = useMutation(api.content.saveEvent);
  const remove = useMutation(api.content.deleteEvent);
  const registrations = useQuery(api.engage.adminRegistrations, {});
  const setRegistration = useMutation(api.engage.setRegistrationStatus);
  const [form, setForm] = useState({
    id: "",
    title: "",
    category: EVENT_CATEGORIES[0],
    theme: "",
    description: "",
    date: "",
    time: "09:00",
    venue: "",
    mode: "in-person",
    status: "proposed",
    registrationOpen: false,
    capacity: "",
    published: false,
  });
  const [message, setMessage] = useState("");

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    const day = fromDateInput(form.date);
    if (!day) {
      setMessage("Set a date for the event.");
      return;
    }
    const [hours, minutes] = form.time.split(":").map(Number);
    const startsAt = new Date(day);
    startsAt.setHours(hours || 9, minutes || 0, 0, 0);
    try {
      await save({
        id: (form.id || undefined) as never,
        title: form.title,
        category: form.category,
        theme: form.theme || undefined,
        description: form.description,
        startsAt: startsAt.getTime(),
        venue: form.venue || undefined,
        mode: form.mode,
        status: form.status,
        registrationOpen: form.registrationOpen,
        capacity: form.capacity ? Number(form.capacity) : undefined,
        programme: [],
        speakers: [],
        resources: [],
        published: form.published,
      });
      setForm({ id: "", title: "", category: EVENT_CATEGORIES[0], theme: "", description: "", date: "", time: "09:00", venue: "", mode: "in-person", status: "proposed", registrationOpen: false, capacity: "", published: false });
      setMessage("Event saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    }
  };

  return (
    <>
      <Panel title="New event" description="Registration is only possible for confirmed events. Proposed events show no registration form.">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title" htmlFor="ev-title" required>
              <Input id="ev-title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="Category" htmlFor="ev-cat">
              <SelectInput id="ev-cat" value={form.category} onChange={(v) => setForm({ ...form, category: v })} options={EVENT_CATEGORIES} />
            </Field>
            <Field label="Date" htmlFor="ev-date" required>
              <Input id="ev-date" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </Field>
            <Field label="Start time" htmlFor="ev-time">
              <Input id="ev-time" type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </Field>
            <Field label="Venue" htmlFor="ev-venue">
              <Input id="ev-venue" value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} />
            </Field>
            <Field label="Format" htmlFor="ev-mode">
              <SelectInput id="ev-mode" value={form.mode} onChange={(v) => setForm({ ...form, mode: v })} options={["in-person", "online", "hybrid"]} />
            </Field>
            <Field label="Status" htmlFor="ev-status">
              <SelectInput id="ev-status" value={form.status} onChange={(v) => setForm({ ...form, status: v })} options={["proposed", "confirmed", "completed", "cancelled"]} />
            </Field>
            <Field label="Capacity (optional)" htmlFor="ev-cap">
              <Input id="ev-cap" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
            </Field>
          </div>
          <Field label="Theme" htmlFor="ev-theme">
            <Input id="ev-theme" value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })} />
          </Field>
          <Field label="Description" htmlFor="ev-desc" required>
            <Textarea id="ev-desc" required rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={form.registrationOpen}
                onChange={(e) => setForm({ ...form, registrationOpen: e.target.checked })}
                className="size-3.5 accent-violet"
              />
              Open registration
            </label>
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="size-3.5 accent-violet"
              />
              Publish event
            </label>
            <Button type="submit" className="bg-violet text-paper hover:bg-violet-soft">
              Save event
            </Button>
            {message && <span className="text-xs text-muted-foreground">{message}</span>}
          </div>
        </form>
      </Panel>

      <Panel title="Events">
        {rows === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">No events yet.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {rows.map((row) => (
              <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-medium">{row.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatDate(row.startsAt)} · {row.category}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusPill status={row.status} />
                  {row.registrationOpen && row.status === "confirmed" && (
                    <span className="text-[10px] text-forest">Registration open</span>
                  )}
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${row.title}`}
                    onClick={async () => {
                      if (!window.confirm(`Delete “${row.title}”?`)) return;
                      await remove({ id: row._id });
                    }}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Event registrations" description="Exported records include personal data. Handle them under the privacy notice.">
        {registrations && registrations.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              downloadCsv(
                "event-registrations.csv",
                registrations.map((r) => ({
                  event: r.eventTitle,
                  name: r.name,
                  email: r.email,
                  organisation: r.organisation ?? "",
                  status: r.status,
                  registered: new Date(r.createdAt).toISOString(),
                })),
              )
            }
          >
            <Download className="size-3.5" />
            Export CSV
          </Button>
        )}
        {registrations === undefined ? (
          <p className="mt-3 text-xs text-muted-foreground">Loading…</p>
        ) : registrations.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">No registrations yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-border/70">
            {registrations.map((r) => (
              <li key={r._id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{r.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {r.email} · {r.eventTitle}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <StatusPill status={r.status} />
                    <select
                      value={r.status}
                      onChange={(e) => setRegistration({ id: r._id, status: e.target.value })}
                      className="h-7 rounded border border-input bg-transparent px-1 text-[11px]"
                      aria-label={`Attendance status for ${r.name}`}
                    >
                      {["registered", "waitlisted", "attended", "cancelled"].map((s) => (
                        <option key={s} value={s}>
                          {titleCase(s)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Opportunities                                                       */
/* ------------------------------------------------------------------ */

function OpportunitiesModule() {
  const rows = useQuery(api.content.adminOpportunities, {});
  const save = useMutation(api.content.saveOpportunity);
  const remove = useMutation(api.content.deleteOpportunity);
  const [form, setForm] = useState({
    id: "",
    title: "",
    type: OPPORTUNITY_TYPES[0],
    description: "",
    eligibility: "",
    responsibilities: "",
    qualifications: "",
    duration: "",
    location: "",
    deadline: "",
    status: "draft",
    published: false,
  });
  const [message, setMessage] = useState("");

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage("");
    const deadline = fromDateInput(form.deadline);
    if (!deadline) {
      setMessage("Set an application deadline.");
      return;
    }
    try {
      await save({
        id: (form.id || undefined) as never,
        title: form.title,
        type: form.type,
        description: form.description,
        eligibility: form.eligibility,
        responsibilities: splitList(form.responsibilities, "\n"),
        qualifications: splitList(form.qualifications, "\n"),
        duration: form.duration,
        location: form.location,
        deadline,
        status: form.status,
        published: form.published,
      });
      setForm({ id: "", title: "", type: OPPORTUNITY_TYPES[0], description: "", eligibility: "", responsibilities: "", qualifications: "", duration: "", location: "", deadline: "", status: "draft", published: false });
      setMessage("Opportunity saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Save failed.");
    }
  };

  return (
    <>
      <Panel title="New opportunity">
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title" htmlFor="op-title" required>
              <Input id="op-title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="Type" htmlFor="op-type">
              <SelectInput id="op-type" value={form.type} onChange={(v) => setForm({ ...form, type: v })} options={OPPORTUNITY_TYPES} />
            </Field>
            <Field label="Duration" htmlFor="op-dur" required>
              <Input id="op-dur" required value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
            </Field>
            <Field label="Location" htmlFor="op-loc" required>
              <Input id="op-loc" required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            </Field>
            <Field label="Deadline" htmlFor="op-deadline" required>
              <Input id="op-deadline" type="date" required value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
            </Field>
            <Field label="Status" htmlFor="op-status">
              <SelectInput id="op-status" value={form.status} onChange={(v) => setForm({ ...form, status: v })} options={["draft", "open", "closed"]} />
            </Field>
          </div>
          <Field label="Description" htmlFor="op-desc" required>
            <Textarea id="op-desc" required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <Field label="Eligibility" htmlFor="op-elig" required>
            <Textarea id="op-elig" required rows={2} value={form.eligibility} onChange={(e) => setForm({ ...form, eligibility: e.target.value })} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Responsibilities (one per line)" htmlFor="op-resp">
              <Textarea id="op-resp" rows={3} value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} />
            </Field>
            <Field label="Qualifications (one per line)" htmlFor="op-qual">
              <Textarea id="op-qual" rows={3} value={form.qualifications} onChange={(e) => setForm({ ...form, qualifications: e.target.value })} />
            </Field>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="size-3.5 accent-violet"
              />
              Publish opportunity
            </label>
            <Button type="submit" className="bg-violet text-paper hover:bg-violet-soft">
              Save opportunity
            </Button>
            {message && <span className="text-xs text-muted-foreground">{message}</span>}
          </div>
        </form>
      </Panel>

      <Panel title="Opportunity records">
        {rows === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">No opportunities yet.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {rows.map((row) => (
              <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-medium">{row.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {row.type} · closes {formatDate(row.deadline, false)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusPill status={row.status} />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${row.title}`}
                    onClick={async () => {
                      if (!window.confirm(`Delete “${row.title}”?`)) return;
                      await remove({ id: row._id });
                    }}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Applications                                                        */
/* ------------------------------------------------------------------ */

function ApplicationsModule() {
  const rows = useQuery(api.engage.adminApplications, {});
  const setStatus = useMutation(api.engage.setApplicationStatus);

  return (
    <Panel
      title="Applications"
      description="Applicant data is restricted. Review status changes are logged with your account."
    >
      {rows === undefined ? (
        <p className="text-xs text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-xs text-muted-foreground">No applications yet.</p>
      ) : (
        <ul className="divide-y divide-border/70">
          {rows.map((row) => (
            <li key={row._id} className="py-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold">{row.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {row.email} · {row.opportunityTitle}
                    {row.cvName ? ` · CV: ${row.cvName}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <StatusPill status={row.status} />
                  <select
                    value={row.status}
                    onChange={(e) => setStatus({ id: row._id, status: e.target.value })}
                    className="h-7 rounded border border-input bg-transparent px-1 text-[11px]"
                    aria-label={`Change status for ${row.name}`}
                  >
                    {["received", "screening", "shortlisted", "interview", "offered", "declined"].map((s) => (
                      <option key={s} value={s}>
                        {titleCase(s)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
                {row.coverNote}
              </p>
              {row.links && (
                <p className="mt-1 text-[11px] break-words text-violet">{row.links}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Enquiries                                                           */
/* ------------------------------------------------------------------ */

function EnquiriesModule() {
  const contact = useQuery(api.engage.adminEnquiries, {});
  const partnerships = useQuery(api.engage.adminPartnershipEnquiries, {});
  const setContact = useMutation(api.engage.setEnquiryStatus);
  const setPartnership = useMutation(api.engage.setPartnershipEnquiryStatus);

  return (
    <>
      <Panel title="Contact enquiries" description="Recorded from the public contact form.">
        {contact === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : contact.length === 0 ? (
          <p className="text-xs text-muted-foreground">No enquiries yet.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {contact.map((row) => (
              <li key={row._id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{row.subject}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {row.name} · {row.email} · {row.category} · {formatDate(row.createdAt, false)}
                    </p>
                  </div>
                  <select
                    value={row.status}
                    onChange={(e) => setContact({ id: row._id, status: e.target.value })}
                    className="h-7 rounded border border-input bg-transparent px-1 text-[11px]"
                    aria-label={`Change status for ${row.subject}`}
                  >
                    {["new", "in-progress", "answered", "closed"].map((s) => (
                      <option key={s} value={s}>
                        {titleCase(s)}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{row.message}</p>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Partnership enquiries" description="Accepting an enquiry does not publish a partner. Add approved partners in the partner register.">
        {partnerships === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : partnerships.length === 0 ? (
          <p className="text-xs text-muted-foreground">No partnership enquiries yet.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {partnerships.map((row) => (
              <li key={row._id} className="py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{row.organisation}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {row.contactName} · {row.email} · {row.orgType} · {row.country}
                    </p>
                  </div>
                  <select
                    value={row.status}
                    onChange={(e) => setPartnership({ id: row._id, status: e.target.value })}
                    className="h-7 rounded border border-input bg-transparent px-1 text-[11px]"
                    aria-label={`Change status for ${row.organisation}`}
                  >
                    {["new", "reviewing", "accepted", "declined"].map((s) => (
                      <option key={s} value={s}>
                        {titleCase(s)}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {row.collaboration}
                  {row.researchArea ? ` · ${row.researchArea}` : ""}
                </p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                  {row.description}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Partners                                                            */
/* ------------------------------------------------------------------ */

function PartnersModule() {
  const rows = useQuery(api.content.adminPartners, {});
  const save = useMutation(api.content.savePartner);
  const remove = useMutation(api.content.deletePartner);
  const [form, setForm] = useState({
    name: "",
    type: ORGANISATION_TYPES[0],
    country: "",
    url: "",
    description: "",
    status: "pending",
    published: false,
  });
  const [message, setMessage] = useState("");

  return (
    <>
      <Panel title="Add an approved partner" description="Publish only where a written agreement exists.">
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            setMessage("");
            try {
              await save({ ...form, country: form.country || undefined, url: form.url || undefined, description: form.description || undefined });
              setForm({ name: "", type: ORGANISATION_TYPES[0], country: "", url: "", description: "", status: "pending", published: false });
              setMessage("Partner saved.");
            } catch (error) {
              setMessage(error instanceof Error ? error.message : "Save failed.");
            }
          }}
          className="space-y-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Organisation" htmlFor="part-name" required>
              <Input id="part-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Field>
            <Field label="Type" htmlFor="part-type">
              <SelectInput id="part-type" value={form.type} onChange={(v) => setForm({ ...form, type: v })} options={ORGANISATION_TYPES} />
            </Field>
            <Field label="Country" htmlFor="part-country">
              <Input id="part-country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
            </Field>
            <Field label="Website" htmlFor="part-url">
              <Input id="part-url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} />
            </Field>
            <Field label="Status" htmlFor="part-status">
              <SelectInput id="part-status" value={form.status} onChange={(v) => setForm({ ...form, status: v })} options={["pending", "approved"]} />
            </Field>
          </div>
          <Field label="Collaboration description" htmlFor="part-desc">
            <Textarea id="part-desc" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="size-3.5 accent-violet"
              />
              Publish partner
            </label>
            <Button type="submit" className="bg-violet text-paper hover:bg-violet-soft">
              Save partner
            </Button>
            {message && <span className="text-xs text-muted-foreground">{message}</span>}
          </div>
        </form>
      </Panel>

      <Panel title="Partner register">
        {rows === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">No partners recorded.</p>
        ) : (
          <ul className="divide-y divide-border/70">
            {rows.map((row) => (
              <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-medium">{row.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {row.type}
                    {row.country ? ` · ${row.country}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusPill status={row.published && row.status === "approved" ? "published" : row.status} />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${row.name}`}
                    onClick={async () => {
                      if (!window.confirm(`Delete “${row.name}” from the register?`)) return;
                      await remove({ id: row._id });
                    }}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Policy records                                                      */
/* ------------------------------------------------------------------ */

function PolicyModule() {
  const rows = useQuery(api.content.adminPolicyRecords, {});
  const save = useMutation(api.content.savePolicyRecord);
  const remove = useMutation(api.content.deletePolicyRecord);
  const [form, setForm] = useState({
    title: "",
    jurisdiction: "ke",
    institution: "",
    sector: "",
    status: "",
    sourceUrl: "",
    verifiedAt: "",
    objectives: "",
    agencies: "",
    notes: "",
    programmeId: "",
    published: false,
  });
  const [message, setMessage] = useState("");

  return (
    <>
      <Panel
        title="Add a verified policy record"
        description="A record needs an official source before it can be published. Do not classify a policy without one."
      >
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            setMessage("");
            try {
              await save({
                title: form.title,
                jurisdiction: form.jurisdiction,
                institution: form.institution,
                sector: form.sector,
                status: form.status,
                legislation: undefined,
                publishedDate: undefined,
                adoptionDate: undefined,
                implementationPeriod: undefined,
                objectives: splitList(form.objectives, "\n"),
                agencies: splitList(form.agencies),
                sourceUrl: form.sourceUrl,
                verifiedAt: form.verifiedAt || undefined,
                notes: form.notes || undefined,
                programmeId: form.programmeId || undefined,
                published: form.published,
              });
              setForm({ title: "", jurisdiction: "ke", institution: "", sector: "", status: "", sourceUrl: "", verifiedAt: "", objectives: "", agencies: "", notes: "", programmeId: "", published: false });
              setMessage("Policy record saved.");
            } catch (error) {
              setMessage(error instanceof Error ? error.message : "Save failed.");
            }
          }}
          className="space-y-3"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Policy title" htmlFor="pol-title" required>
              <Input id="pol-title" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="Jurisdiction" htmlFor="pol-jur">
              <SelectInput
                id="pol-jur"
                value={form.jurisdiction}
                onChange={(v) => setForm({ ...form, jurisdiction: v })}
                options={[
                  { value: "ke", label: "Kenya" },
                  { value: "ea", label: "East Africa" },
                  { value: "africa", label: "Africa" },
                  { value: "global", label: "Global" },
                ]}
              />
            </Field>
            <Field label="Responsible institution" htmlFor="pol-inst" required>
              <Input id="pol-inst" required value={form.institution} onChange={(e) => setForm({ ...form, institution: e.target.value })} />
            </Field>
            <Field label="Sector" htmlFor="pol-sector" required>
              <Input id="pol-sector" required value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} />
            </Field>
            <Field label="Policy status" htmlFor="pol-status" required>
              <Input id="pol-status" required value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} placeholder="In force" />
            </Field>
            <Field label="Official source URL" htmlFor="pol-src" required>
              <Input id="pol-src" required value={form.sourceUrl} onChange={(e) => setForm({ ...form, sourceUrl: e.target.value })} />
            </Field>
            <Field label="Last verified (date)" htmlFor="pol-verified">
              <Input id="pol-verified" type="date" value={form.verifiedAt} onChange={(e) => setForm({ ...form, verifiedAt: e.target.value })} />
            </Field>
            <Field label="Programme" htmlFor="pol-prog">
              <SelectInput
                id="pol-prog"
                value={form.programmeId}
                onChange={(v) => setForm({ ...form, programmeId: v })}
                options={PROGRAMMES.map((p) => ({ value: p.slug, label: p.title }))}
                placeholder="Unassigned"
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Objectives (one per line)" htmlFor="pol-obj">
              <Textarea id="pol-obj" rows={3} value={form.objectives} onChange={(e) => setForm({ ...form, objectives: e.target.value })} />
            </Field>
            <Field label="Responsible agencies (comma separated)" htmlFor="pol-ag">
              <Textarea id="pol-ag" rows={3} value={form.agencies} onChange={(e) => setForm({ ...form, agencies: e.target.value })} />
            </Field>
          </div>
          <Field label="Research notes" htmlFor="pol-notes">
            <Textarea id="pol-notes" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </Field>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="size-3.5 accent-violet"
              />
              Publish record
            </label>
            <Button type="submit" className="bg-violet text-paper hover:bg-violet-soft">
              Save record
            </Button>
            {message && <span className="text-xs text-muted-foreground">{message}</span>}
          </div>
        </form>
      </Panel>

      <Panel title="Policy records">
        {rows === undefined ? (
          <p className="text-xs text-muted-foreground">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No policy records. The public tracker shows a development notice until verified records
            are published.
          </p>
        ) : (
          <ul className="divide-y divide-border/70">
            {rows.map((row) => (
              <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-medium">{row.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {row.institution} · {row.sector} · verified {row.verifiedAt ?? "not dated"}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusPill status={row.published ? "published" : "draft"} />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete ${row.title}`}
                    onClick={async () => {
                      if (!window.confirm(`Delete “${row.title}”?`)) return;
                      await remove({ id: row._id });
                    }}
                  >
                    <Trash2 className="size-3.5 text-destructive" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Subscribers, audit, access                                          */
/* ------------------------------------------------------------------ */

function SubscribersModule() {
  const rows = useQuery(api.engage.adminSubscribers, {});
  const deactivate = useMutation(api.engage.deactivateSubscriber);

  return (
    <Panel title="Newsletter subscribers" description="Personal data. Export only for the newsletter tool you are authorised to use.">
      {rows && rows.length > 0 && (
        <Button
          variant="outline"
          size="sm"
          onClick={() =>
            downloadCsv(
              "newsletter-subscribers.csv",
              rows.map((r) => ({
                email: r.email,
                name: r.name ?? "",
                active: r.active,
                source: r.source,
                subscribed: new Date(r.createdAt).toISOString(),
              })),
            )
          }
        >
          <Download className="size-3.5" />
          Export CSV
        </Button>
      )}
      {rows === undefined ? (
        <p className="mt-3 text-xs text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-xs text-muted-foreground">No subscribers yet.</p>
      ) : (
        <ul className="mt-3 divide-y divide-border/70">
          {rows.map((row) => (
            <li key={row._id} className="flex items-center justify-between gap-2 py-2">
              <div>
                <p className="text-sm">{row.email}</p>
                <p className="text-[11px] text-muted-foreground">
                  {row.name ? `${row.name} · ` : ""}from {row.source} · {formatDate(row.createdAt, false)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusPill status={row.active ? "active" : "closed"} />
                {row.active && (
                  <Button variant="ghost" size="sm" onClick={() => deactivate({ id: row._id })}>
                    Deactivate
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function AuditModule() {
  const rows = useQuery(api.content.adminAudit, { limit: 200 });
  return (
    <Panel title="Administrative activity log" description="Every content action is recorded with the responsible account and time.">
      {rows === undefined ? (
        <p className="text-xs text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-xs text-muted-foreground">No activity recorded yet.</p>
      ) : (
        <ul className="divide-y divide-border/70">
          {rows.map((row) => (
            <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <div>
                <p className="text-[13px]">
                  <span className="font-medium">{row.action}</span> · {row.entity}
                  {row.detail ? ` · ${row.detail}` : ""}
                </p>
                <p className="text-[11px] text-muted-foreground">{row.actorEmail}</p>
              </div>
              <p className="num text-[11px] text-muted-foreground">
                {new Date(row.at).toLocaleString("en-GB")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function UsersModule() {
  const rows = useQuery(api.content.adminUsers, {});
  const setRole = useMutation(api.content.setUserRole);

  return (
    <Panel title="Access and roles" description="Roles determine permissions. Changes are logged.">
      {rows === undefined ? (
        <p className="text-xs text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-xs text-muted-foreground">No accounts yet.</p>
      ) : (
        <ul className="divide-y divide-border/70">
          {rows.map((row) => (
            <li key={row._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div>
                <p className="text-sm font-medium">{row.name || "(no name)"}</p>
                <p className="text-[11px] text-muted-foreground">{row.email}</p>
              </div>
              <select
                value={row.role}
                onChange={(e) => setRole({ userId: row._id, role: e.target.value })}
                className="h-7 rounded border border-input bg-transparent px-1 text-[11px]"
                aria-label={`Role for ${row.email}`}
              >
                {[
                  "super_admin",
                  "executive_admin",
                  "research_director",
                  "researcher",
                  "editor",
                  "events_admin",
                  "partnerships_admin",
                  "data_admin",
                  "fellowship_admin",
                  "viewer",
                ].map((role) => (
                  <option key={role} value={role}>
                    {titleCase(role)}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
