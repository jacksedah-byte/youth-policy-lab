import { useState } from "react";
import { Link, useParams } from "react-router";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, CalendarDays, Check, Loader2, MapPin, Radio } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Callout,
  Field,
  Prose,
  StatusPill,
  formatDateTime,
} from "@/components/institutional/Kit";
import NotFound from "./NotFound";

export default function EventDetail() {
  const { slug = "" } = useParams();
  const event = useQuery(api.content.getEvent, { slug });
  const register = useMutation(api.engage.registerForEvent);

  const [form, setForm] = useState({
    name: "",
    email: "",
    organisation: "",
    position: "",
    accessibility: "",
  });
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  if (event === null) return <NotFound />;
  if (event === undefined) {
    return (
      <PageShell>
        <p className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-muted-foreground">
          Loading the event…
        </p>
      </PageShell>
    );
  }

  const canRegister =
    event.published && event.status === "confirmed" && event.registrationOpen && event.startsAt > Date.now();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setState("error");
      setMessage("Please confirm consent to register.");
      return;
    }
    setState("sending");
    setMessage("");
    try {
      const result = await register({
        eventId: event._id,
        name: form.name,
        email: form.email,
        organisation: form.organisation || undefined,
        position: form.position || undefined,
        accessibility: form.accessibility || undefined,
        consent: true,
      });
      setState("done");
      setMessage(
        result.status === "waitlisted"
          ? "The event has reached capacity. You are on the waitlist and will be contacted if a place opens."
          : "Registration received. A confirmation is sent to the email address you provided.",
      );
      setForm({ name: "", email: "", organisation: "", position: "", accessibility: "" });
      setConsent(false);
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Registration failed. Try again.");
    }
  };

  return (
    <PageShell>
      <header className="border-b border-border/70 bg-card">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet"
          >
            <ArrowLeft className="size-3.5" />
            All events
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <p className="eyebrow text-violet">{event.category}</p>
            <StatusPill status={event.status} />
          </div>
          <h1 className="mt-3 max-w-3xl font-serif-display text-4xl leading-[1.1] tracking-tight sm:text-[2.8rem]">
            {event.title}
          </h1>
          {event.theme && (
            <p className="mt-2 max-w-2xl text-lg leading-snug text-muted-foreground">
              {event.theme}
            </p>
          )}
          <dl className="mt-6 grid gap-4 border-t border-border/70 pt-5 sm:grid-cols-3">
            <div>
              <dt className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                Date and time
              </dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-sm">
                <CalendarDays className="size-4 text-violet" />
                {formatDateTime(event.startsAt)}
              </dd>
            </div>
            <div>
              <dt className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                Venue and format
              </dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-sm">
                {event.mode === "online" ? (
                  <Radio className="size-4 text-violet" />
                ) : (
                  <MapPin className="size-4 text-violet" />
                )}
                {event.venue ?? (event.mode === "online" ? "Online" : "Venue to be confirmed")}
                <span className="text-xs text-muted-foreground">({event.mode})</span>
              </dd>
            </div>
            <div>
              <dt className="num text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                Registration
              </dt>
              <dd className="mt-1 text-sm">
                {canRegister ? "Open" : event.status === "completed" ? "Event closed" : "Not open"}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.5fr_1fr] lg:px-8">
        <div className="space-y-9">
          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">About this event</h2>
            <Prose text={event.description} className="mt-3" />
          </section>

          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">Programme</h2>
            {event.programme.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                The programme is published once the convening is confirmed. Speakers appear only
                after they have agreed to take part.
              </p>
            ) : (
              <ol className="mt-4 space-y-0">
                {event.programme.map((line, i) => (
                  <li key={i} className="flex gap-4 border-t border-border/70 py-3">
                    <span className="num w-20 shrink-0 text-xs text-violet">{line.time}</span>
                    <div>
                      <p className="text-sm font-medium">{line.title}</p>
                      {line.detail && (
                        <p className="mt-0.5 text-[13px] text-muted-foreground">{line.detail}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section>
            <h2 className="font-serif-display text-2xl tracking-tight">Speakers and moderators</h2>
            {event.speakers.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No speaker is confirmed for publication yet. The Lab does not list invited speakers
                before acceptance.
              </p>
            ) : (
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {event.speakers.map((s) => (
                  <li key={s.name} className="rounded-lg border border-border/70 bg-card p-4">
                    <p className="text-sm font-semibold">{s.name}</p>
                    {s.role && <p className="mt-0.5 text-xs text-muted-foreground">{s.role}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {event.report && (
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Event report</h2>
              <Prose text={event.report} className="mt-3" />
            </section>
          )}

          {event.resources.length > 0 && (
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Resources</h2>
              <ul className="mt-3 space-y-2">
                {event.resources.map((r) => (
                  <li key={r.url}>
                    <a href={r.url} target="_blank" rel="noreferrer" className="text-sm text-violet underline">
                      {r.label}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside>
          {canRegister ? (
            <form onSubmit={submit} className="thin-frame space-y-3 rounded-xl bg-card p-5" noValidate>
              <div>
                <p className="eyebrow text-violet-soft">Registration</p>
                <h2 className="mt-1 font-serif-display text-xl tracking-tight">Reserve a place</h2>
              </div>
              <Field label="Full name" htmlFor="reg-name" required>
                <Input
                  id="reg-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Field>
              <Field label="Email address" htmlFor="reg-email" required>
                <Input
                  id="reg-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </Field>
              <Field label="Organisation" htmlFor="reg-org">
                <Input
                  id="reg-org"
                  value={form.organisation}
                  onChange={(e) => setForm({ ...form, organisation: e.target.value })}
                />
              </Field>
              <Field label="Position" htmlFor="reg-pos">
                <Input
                  id="reg-pos"
                  value={form.position}
                  onChange={(e) => setForm({ ...form, position: e.target.value })}
                />
              </Field>
              <Field
                label="Accessibility or dietary requirements"
                htmlFor="reg-access"
                hint="Optional. Used only to prepare the venue."
              >
                <Textarea
                  id="reg-access"
                  rows={2}
                  value={form.accessibility}
                  onChange={(e) => setForm({ ...form, accessibility: e.target.value })}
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
                  I consent to the Lab processing these details to administer my registration, as
                  described in the{" "}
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
                Register
              </Button>
              {message && (
                <p
                  role="status"
                  className={
                    state === "error"
                      ? "text-xs text-destructive"
                      : "flex items-start gap-1.5 text-xs text-forest"
                  }
                >
                  {state === "done" && <Check className="mt-0.5 size-3.5 shrink-0" />}
                  {message}
                </p>
              )}
            </form>
          ) : (
            <div className="space-y-4">
              <Callout
                title={
                  event.status === "proposed"
                    ? "This convening is proposed"
                    : event.status === "completed"
                      ? "This event has taken place"
                      : "Registration is not open"
                }
                tone="sand"
              >
                {event.status === "proposed"
                  ? "The theme, date, venue and programme are published only once the Lab confirms them. No registration is accepted for a proposed event."
                  : event.status === "completed"
                    ? "The event record remains public as part of the archive. Reports and materials appear here when published."
                    : "Registration opens when the event is confirmed. The record will show a registration form at that point."}
              </Callout>
              <div className="rounded-xl border border-border/70 bg-card p-5">
                <p className="text-sm font-semibold">Media and partnerships</p>
                <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                  For press accreditation or event partnership, use the contact form and select the
                  relevant category.
                </p>
                <div className="mt-3 flex flex-col gap-1">
                  <Link to="/contact?category=Media%20enquiry" className="text-xs font-semibold text-violet">
                    Media enquiry
                  </Link>
                  <Link to="/partnerships" className="text-xs font-semibold text-violet">
                    Partnership enquiry
                  </Link>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </PageShell>
  );
}
