import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { useMutation, useQuery } from "convex/react";
import { Check, Loader2, Mail, MapPin, Phone } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ENQUIRY_CATEGORIES } from "@/lib/institution";
import { Field, SelectInput } from "@/components/institutional/Kit";

export default function Contact() {
  const [searchParams] = useSearchParams();
  const preset = searchParams.get("category") ?? "";
  const submit = useMutation(api.engage.submitEnquiry);
  const channels = useQuery(api.engage.contactChannels, {});

  const [form, setForm] = useState({
    name: "",
    email: "",
    organisation: "",
    category: ENQUIRY_CATEGORIES.includes(preset) ? preset : "",
    subject: "",
    message: "",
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
        "Enquiry received. The Lab records every enquiry and replies to the address you provide.",
      );
      setForm({
        name: "",
        email: "",
        organisation: "",
        category: "",
        subject: "",
        message: "",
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
        eyebrow="Contact"
        title="Talk to the Lab."
        lede="General, research, media, partnership, fellowship and event enquiries. Every enquiry is recorded and routed to the responsible team."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.25fr]">
          <div className="space-y-4">
            <div className="thin-frame rounded-xl bg-card p-6">
              <h2 className="font-serif-display text-2xl tracking-tight">Enquiry routes</h2>
              <ul className="mt-4 space-y-3">
                {[
                  ["General enquiry", "Institutional questions, documents and correspondence."],
                  ["Research enquiry", "Research design, data, methods and peer review."],
                  ["Media enquiry", "Interviews, comment, press accreditation and media requests."],
                  ["Partnership enquiry", "Collaboration, funding and institutional partnerships."],
                  ["Fellowship enquiry", "Fellowships, internships and research opportunities."],
                  ["Event enquiry", "Dialogues, convenings, registration and attendance."],
                ].map(([category, body]) => (
                  <li key={category}>
                    <button
                      type="button"
                      onClick={() => set("category")(category)}
                      className="w-full text-left"
                    >
                      <p className="text-sm font-semibold tracking-tight text-foreground hover:text-violet">
                        {category}
                      </p>
                      <p className="text-[12px] leading-relaxed text-muted-foreground">{body}</p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="thin-frame rounded-xl bg-card p-6">
              <h2 className="text-sm font-semibold tracking-tight">Institutional contact details</h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 size-4 shrink-0 text-violet" />
                  <span>
                    {channels?.email ? (
                      <a href={`mailto:${channels.email}`} className="underline">
                        {channels.email}
                      </a>
                    ) : (
                      "Institutional email addresses are published here when confirmed. Until then, the enquiry form is the official channel and every submission is recorded."
                    )}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-violet" />
                  <span>{channels?.address || "Nairobi, Kenya. Office address published on confirmation."}</span>
                </li>
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 size-4 shrink-0 text-violet" />
                  <span>{channels?.phone || "Telephone lines are published when confirmed."}</span>
                </li>
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                Read the{" "}
                <Link to="/policies/privacy" className="underline">
                  privacy notice
                </Link>{" "}
                to see how enquiry data is stored, retained and protected.
              </p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="thin-frame space-y-3 rounded-xl bg-card p-6" noValidate>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Name" htmlFor="c-name" required>
                <Input
                  id="c-name"
                  required
                  value={form.name}
                  onChange={(e) => set("name")(e.target.value)}
                />
              </Field>
              <Field label="Email" htmlFor="c-email" required>
                <Input
                  id="c-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => set("email")(e.target.value)}
                />
              </Field>
              <Field label="Organisation" htmlFor="c-org">
                <Input
                  id="c-org"
                  value={form.organisation}
                  onChange={(e) => set("organisation")(e.target.value)}
                />
              </Field>
              <Field label="Enquiry category" htmlFor="c-cat" required>
                <SelectInput
                  id="c-cat"
                  value={form.category}
                  onChange={set("category")}
                  options={ENQUIRY_CATEGORIES}
                  placeholder="Select a category"
                  required
                />
              </Field>
            </div>
            <Field label="Subject" htmlFor="c-subject" required>
              <Input
                id="c-subject"
                required
                value={form.subject}
                onChange={(e) => set("subject")(e.target.value)}
              />
            </Field>
            <Field
              label="Message"
              htmlFor="c-msg"
              required
              hint="At least 20 characters. Do not send confidential research data through this form."
            >
              <Textarea
                id="c-msg"
                required
                rows={6}
                value={form.message}
                onChange={(e) => set("message")(e.target.value)}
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
                I consent to the Lab storing these details to respond to this enquiry, as described
                in the privacy notice.
              </span>
            </label>
            <Button
              type="submit"
              disabled={state === "sending"}
              className="bg-violet text-paper hover:bg-violet-soft"
            >
              {state === "sending" && <Loader2 className="size-4 animate-spin" />}
              Send enquiry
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
        </div>
      </section>
    </PageShell>
  );
}
