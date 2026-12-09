import { useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery } from "convex/react";
import { Check, Handshake, Loader2 } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ORGANISATION_TYPES,
  PARTNERSHIP_TYPES,
  PROGRAMMES,
} from "@/lib/institution";
import {
  Callout,
  EmptyList,
  Field,
  SectionHead,
  SelectInput,
} from "@/components/institutional/Kit";

export default function Partnerships() {
  const partners = useQuery(api.content.listPartners, {});
  const submit = useMutation(api.engage.submitPartnershipEnquiry);

  const [form, setForm] = useState({
    organisation: "",
    contactName: "",
    email: "",
    orgType: "",
    country: "",
    collaboration: "",
    researchArea: "",
    description: "",
  });
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setState("error");
      setMessage("Please confirm consent before sending the enquiry.");
      return;
    }
    setState("sending");
    setMessage("");
    try {
      await submit({ ...form, consent: true });
      setState("done");
      setMessage(
        "Enquiry received. The partnerships team reviews every proposal. A submission does not create a partnership or a public listing.",
      );
      setForm({
        organisation: "",
        contactName: "",
        email: "",
        orgType: "",
        country: "",
        collaboration: "",
        researchArea: "",
        description: "",
      });
      setConsent(false);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Submission failed. Try again.");
    }
  };

  return (
    <PageShell>
      <PageIntro
        eyebrow="Partnerships"
        title="Research is stronger when it is shared."
        lede="The Lab works with universities, research institutions, think tanks, public bodies, regional organisations, civil society, development agencies and independent researchers. Partnerships are structured, documented and published only after both parties agree."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHead
          eyebrow="Approved partners"
          title="Institutional partners and collaborators."
          lede="Only approved partnerships appear here. A submitted enquiry is never displayed as a partnership."
        />
        {partners === undefined ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading the partner register…</p>
        ) : partners.length === 0 ? (
          <div className="mt-6">
            <EmptyList
              title="No partnership is approved for publication yet."
              body="The partner register is published from approved records only. Approved institutional partners will be listed with their organisation type and the nature of the collaboration."
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {partners.map((partner) => (
              <article key={partner._id} className="thin-frame rounded-xl bg-card p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-lg bg-violet/10 text-violet">
                    <Handshake className="size-5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold tracking-tight">{partner.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {partner.type}
                      {partner.country ? ` · ${partner.country}` : ""}
                    </p>
                  </div>
                </div>
                {partner.description && (
                  <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
                    {partner.description}
                  </p>
                )}
                {partner.url && (
                  <a
                    href={partner.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block text-xs font-semibold text-violet"
                  >
                    Organisation website
                  </a>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="How we work together"
            title="Nine forms of collaboration."
            lede="Each has its own terms, outputs and disclosure requirements. The partnership framework sets them out."
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PARTNERSHIP_TYPES.map((type, i) => (
              <div key={type} className="rounded-lg border border-border/70 bg-paper p-4">
                <p className="num text-[10px] text-violet">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-1 text-sm font-semibold tracking-tight">{type}</p>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Callout title="Independence is a condition of partnership">
              Funding and collaboration agreements never determine findings. The Lab discloses
              funders, retains editorial control and publishes corrections. Read the{" "}
              <Link to="/policies/research-independence" className="underline">
                independence statement
              </Link>{" "}
              and the{" "}
              <Link to="/policies/partnership-framework" className="underline">
                partnership framework
              </Link>
              .
            </Callout>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="font-serif-display text-3xl leading-tight tracking-tight">
              Propose a collaboration.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Tell the Lab what you want to do, with whom, and what it would produce. The
              partnerships team reviews every submission and responds through the contact address
              you provide.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              {[
                "Research collaboration and joint publications",
                "Research funding with independence safeguards",
                "Policy dialogues and convenings",
                "Data and knowledge partnerships",
                "Academic and fellowship partnerships",
                "Technical and advisory collaboration",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-violet/50" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-xs leading-relaxed text-muted-foreground">
              Enquiries are stored securely and are visible only to authorised administrators.
              Personal data is handled under the{" "}
              <Link to="/policies/privacy" className="underline">
                privacy notice
              </Link>
              .
            </p>
          </div>

          <form onSubmit={onSubmit} className="thin-frame space-y-3 rounded-xl bg-card p-6" noValidate>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Organisation name" htmlFor="p-org" required>
                <Input
                  id="p-org"
                  required
                  value={form.organisation}
                  onChange={(e) => set("organisation")(e.target.value)}
                />
              </Field>
              <Field label="Contact person" htmlFor="p-contact" required>
                <Input
                  id="p-contact"
                  required
                  value={form.contactName}
                  onChange={(e) => set("contactName")(e.target.value)}
                />
              </Field>
              <Field label="Official email" htmlFor="p-email" required>
                <Input
                  id="p-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => set("email")(e.target.value)}
                />
              </Field>
              <Field label="Country" htmlFor="p-country" required>
                <Input
                  id="p-country"
                  required
                  value={form.country}
                  onChange={(e) => set("country")(e.target.value)}
                />
              </Field>
              <Field label="Organisation type" htmlFor="p-type" required>
                <SelectInput
                  id="p-type"
                  value={form.orgType}
                  onChange={set("orgType")}
                  options={ORGANISATION_TYPES}
                  placeholder="Select a type"
                  required
                />
              </Field>
              <Field label="Proposed collaboration" htmlFor="p-collab" required>
                <SelectInput
                  id="p-collab"
                  value={form.collaboration}
                  onChange={set("collaboration")}
                  options={PARTNERSHIP_TYPES}
                  placeholder="Select a form"
                  required
                />
              </Field>
            </div>
            <Field label="Relevant research area" htmlFor="p-area">
              <SelectInput
                id="p-area"
                value={form.researchArea}
                onChange={set("researchArea")}
                options={PROGRAMMES.map((p) => p.title)}
                placeholder="Any programme"
              />
            </Field>
            <Field
              label="Description of the opportunity"
              htmlFor="p-desc"
              required
              hint="What the collaboration would do, the outputs, the timeline and who leads it."
            >
              <Textarea
                id="p-desc"
                required
                rows={5}
                value={form.description}
                onChange={(e) => set("description")(e.target.value)}
              />
            </Field>
            <label className="flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 size-3.5 accent-violet"
              />
              <span>
                I consent to the Lab storing these details to assess this enquiry and contacting me
                about it.
              </span>
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                disabled={state === "sending"}
                className="bg-violet text-paper hover:bg-violet-soft"
              >
                {state === "sending" && <Loader2 className="size-4 animate-spin" />}
                Send partnership enquiry
              </Button>
              <p className="text-[11px] text-muted-foreground">
                Submissions are not published as partnerships.
              </p>
            </div>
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
        </div>
      </section>
    </PageShell>
  );
}
