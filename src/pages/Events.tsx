import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { ArrowRight, CalendarDays, MapPin, Radio } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Button } from "@/components/ui/button";
import { EVENT_CATEGORIES } from "@/lib/institution";
import {
  EmptyList,
  SelectInput,
  formatDateTime,
  StatusPill,
} from "@/components/institutional/Kit";

export default function Events() {
  const [category, setCategory] = useState("");
  const [scope, setScope] = useState<"upcoming" | "past" | "all">("upcoming");
  const events = useQuery(api.content.listEvents, {
    category: category || undefined,
    includePast: true,
  });

  const now = Date.now();
  const rows = (events ?? []).filter((e) => {
    if (scope === "upcoming") return e.startsAt >= now;
    if (scope === "past") return e.startsAt < now;
    return true;
  });

  return (
    <PageShell>
      <PageIntro
        eyebrow="Dialogues & Events"
        title="Convening the people who decide."
        lede="Policy dialogues, research roundtables, public forums, lectures and stakeholder consultations. Registration opens only for confirmed events, and every confirmed event carries its programme and speakers."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            {(["upcoming", "past", "all"] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setScope(value)}
                className={
                  scope === value
                    ? "rounded-full border border-violet bg-violet px-3.5 py-1.5 text-xs font-semibold text-paper capitalize"
                    : "rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold text-foreground/70 capitalize hover:border-violet/40"
                }
              >
                {value}
              </button>
            ))}
          </div>
          <div className="sm:w-72">
            <SelectInput
              value={category}
              onChange={setCategory}
              options={EVENT_CATEGORIES}
              placeholder="All event categories"
            />
          </div>
        </div>

        {events === undefined ? (
          <p className="mt-8 text-sm text-muted-foreground">Loading events…</p>
        ) : rows.length === 0 ? (
          <div className="mt-8 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
            <EmptyList
              title="No event is published for this selection."
              body="Events appear here once they are confirmed and published. Proposed convenings are listed with a proposed status and no registration. See the Kenya Policy Dialogues for the Lab's flagship convening."
            />
            <div className="grain rounded-xl bg-forest-deep p-6 text-paper">
              <p className="eyebrow text-sand">Flagship convening</p>
              <h2 className="mt-2 font-serif-display text-2xl leading-tight">
                Kenya Policy Dialogues
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-paper/70">
                The proposed annual convening on the state of policy, governance and development in
                Kenya. Theme, date and programme are published once confirmed.
              </p>
              <Button asChild className="mt-4 bg-sand text-forest-deep hover:bg-sand/90">
                <Link to="/dialogues">
                  View the proposal
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {rows.map((event) => (
              <article
                key={event._id}
                className="thin-frame rounded-xl bg-card p-6 transition-colors hover:border-violet/40"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="eyebrow text-violet">{event.category}</p>
                      <StatusPill status={event.status} />
                      {event.registrationOpen && event.status === "confirmed" && (
                        <span className="rounded-full bg-forest/10 px-2 py-0.5 text-[9px] font-semibold tracking-wide text-forest uppercase">
                          Registration open
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 font-serif-display text-[1.6rem] leading-snug tracking-tight">
                      <Link to={`/events/${event.slug}`} className="hover:text-violet">
                        {event.title}
                      </Link>
                    </h2>
                    {event.theme && (
                      <p className="mt-1 text-sm text-muted-foreground">{event.theme}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="size-3.5" />
                      {formatDateTime(event.startsAt)}
                    </p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                      {event.mode === "online" ? (
                        <Radio className="size-3.5" />
                      ) : (
                        <MapPin className="size-3.5" />
                      )}
                      {event.venue ?? (event.mode === "online" ? "Online" : "Venue to be confirmed")}
                    </p>
                  </div>
                </div>
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                  {event.description}
                </p>
                <Link
                  to={`/events/${event.slug}`}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet"
                >
                  Event details
                  <ArrowRight className="size-3.5" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
