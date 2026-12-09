import { useState } from "react";
import { Link, useParams } from "react-router";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, CalendarClock, Check, Loader2, MapPin, Paperclip } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Callout, Field, Prose, StatusPill, formatDate } from "@/components/institutional/Kit";
import NotFound from "./NotFound";

const MAX_CV_BYTES = 5 * 1024 * 1024;

export default function OpportunityDetail() {
  const { slug = "" } = useParams();
  const opportunity = useQuery(api.content.getOpportunity, { slug });
  const submit = useMutation(api.engage.submitApplication);
  const generateUploadUrl = useMutation(api.engage.generateApplicantUploadUrl);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organisation: "",
    coverNote: "",
    links: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  if (opportunity === null) return <NotFound />;
  if (opportunity === undefined) {
    return (
      <PageShell>
        <p className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-muted-foreground">
          Loading the opportunity…
        </p>
      </PageShell>
    );
  }

  const isOpen = opportunity.status === "open" && opportunity.deadline >= Date.now();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setState("error");
      setMessage("Please confirm consent before submitting the application.");
      return;
    }
    if (file && file.size > MAX_CV_BYTES) {
      setState("error");
      setMessage("The CV must be 5 MB or smaller.");
      return;
    }
    setState("sending");
    setMessage("");
    try {
      let cvStorageId: string | undefined;
      if (file) {
        const uploadUrl = await generateUploadUrl({});
        const response = await fetch(uploadUrl, {
          method: "POST",
          headers: { "Content-Type": file.type || "application/octet-stream" },
          body: file,
        });
        if (!response.ok) throw new Error("The CV could not be uploaded. Try a smaller file.");
        const payload = (await response.json()) as { storageId?: string };
        cvStorageId = payload.storageId;
      }

      await submit({
        opportunityId: opportunity._id,
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
        organisation: form.organisation || undefined,
        coverNote: form.coverNote,
        cvName: file?.name,
        cvStorageId: cvStorageId as never,
        links: form.links || undefined,
        consent: true,
      });
      setState("done");
      setMessage("Application received and recorded with a reference for the fellowship team.");
      setForm({ name: "", email: "", phone: "", organisation: "", coverNote: "", links: "" });
      setFile(null);
      setConsent(false);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Submission failed. Try again.");
    }
  };

  return (
    <PageShell>
      <header className="border-b border-border/70 bg-card">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            to="/get-involved"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet"
          >
            <ArrowLeft className="size-3.5" />
            All opportunities
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <p className="eyebrow text-violet">{opportunity.type}</p>
            <StatusPill status={isOpen ? "open" : "closed"} />
          </div>
          <h1 className="mt-3 max-w-3xl font-serif-display text-4xl leading-[1.1] tracking-tight sm:text-[2.7rem]">
            {opportunity.title}
          </h1>
          <dl className="mt-6 grid gap-4 border-t border-border/70 pt-5 sm:grid-cols-3">
            <div>
              <dt className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                Deadline
              </dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-sm">
                <CalendarClock className="size-4 text-violet" />
                {formatDate(opportunity.deadline)}
              </dd>
            </div>
            <div>
              <dt className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                Location
              </dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-sm">
                <MapPin className="size-4 text-violet" />
                {opportunity.location}
              </dd>
            </div>
            <div>
              <dt className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                Duration
              </dt>
              <dd className="mt-1 text-sm">{opportunity.duration}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:px-8">
        <div className="space-y-8">
          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">The opportunity</h2>
            <Prose text={opportunity.description} className="mt-3" />
          </section>
          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">Eligibility</h2>
            <Prose text={opportunity.eligibility} className="mt-3" />
          </section>
          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">Responsibilities</h2>
            <ul className="mt-3 space-y-2">
              {opportunity.responsibilities.map((item) => (
                <li key={item} className="flex gap-2 text-[15px] leading-relaxed text-foreground/85">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet/60" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">Required qualifications</h2>
            <ul className="mt-3 space-y-2">
              {opportunity.qualifications.map((item) => (
                <li key={item} className="flex gap-2 text-[15px] leading-relaxed text-foreground/85">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-violet/60" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">Selection process</h2>
            <ol className="mt-3 space-y-2">
              {[
                "Applications are screened against the stated eligibility and qualifications.",
                "Shortlisted applicants are invited to a written exercise or conversation.",
                "References are requested for final candidates.",
                "Decisions are communicated to every applicant who submits an application.",
              ].map((step, i) => (
                <li key={step} className="flex gap-3 text-[15px] leading-relaxed text-foreground/85">
                  <span className="num text-xs font-semibold text-violet">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside>
          {isOpen ? (
            <form onSubmit={onSubmit} className="thin-frame space-y-3 rounded-xl bg-card p-5" noValidate>
              <div>
                <p className="eyebrow text-violet-soft">Application</p>
                <h2 className="mt-1 font-serif-display text-xl tracking-tight">Apply for this role</h2>
              </div>
              <Field label="Full name" htmlFor="a-name" required>
                <Input
                  id="a-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Field>
              <Field label="Email" htmlFor="a-email" required>
                <Input
                  id="a-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </Field>
              <Field label="Phone" htmlFor="a-phone">
                <Input
                  id="a-phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </Field>
              <Field label="Organisation or institution" htmlFor="a-org">
                <Input
                  id="a-org"
                  value={form.organisation}
                  onChange={(e) => setForm({ ...form, organisation: e.target.value })}
                />
              </Field>
              <Field
                label="Cover note"
                htmlFor="a-note"
                required
                hint="Why this role, what you would contribute, and the evidence you would bring. 40 characters minimum."
              >
                <Textarea
                  id="a-note"
                  required
                  rows={5}
                  value={form.coverNote}
                  onChange={(e) => setForm({ ...form, coverNote: e.target.value })}
                />
              </Field>
              <Field
                label="Writing sample or portfolio links"
                htmlFor="a-links"
                hint="One or two links, separated by spaces."
              >
                <Input
                  id="a-links"
                  value={form.links}
                  onChange={(e) => setForm({ ...form, links: e.target.value })}
                />
              </Field>
              <Field label="CV (PDF or Word, max 5 MB)" htmlFor="a-cv">
                <div className="flex items-center gap-2 rounded-md border border-dashed border-border px-3 py-2">
                  <Paperclip className="size-4 text-muted-foreground" />
                  <input
                    id="a-cv"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="w-full text-xs"
                  />
                </div>
              </Field>
              <label className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 size-3.5 accent-violet"
                />
                <span>
                  I consent to the Lab storing this application and CV to assess it, as described in
                  the{" "}
                  <Link to="/policies/privacy" className="underline">
                    privacy notice
                  </Link>
                  .
                </span>
              </label>
              <Button
                type="submit"
                disabled={state === "sending"}
                className="w-full bg-violet text-paper hover:bg-violet-soft"
              >
                {state === "sending" && <Loader2 className="size-4 animate-spin" />}
                Submit application
              </Button>
              {message && (
                <p
                  role="status"
                  className={
                    state === "error"
                      ? "text-xs text-destructive"
                      : "flex items-start gap-1.5 text-xs leading-relaxed text-forest"
                  }
                >
                  {state === "done" && <Check className="mt-0.5 size-3.5 shrink-0" />}
                  {message}
                </p>
              )}
            </form>
          ) : (
            <div className="space-y-4">
              <Callout title="Applications are closed" tone="sand">
                This call has closed. The record stays public so the terms on offer remain
                checkable. Open calls appear on the Get Involved page.
              </Callout>
              <Button asChild variant="outline" className="w-full">
                <Link to="/get-involved">See open opportunities</Link>
              </Button>
            </div>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
