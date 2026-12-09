import { Link } from "react-router";
import { useQuery } from "convex/react";
import { ArrowRight, CalendarClock, MapPin } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { OPPORTUNITY_TYPES } from "@/lib/institution";
import {
  EmptyList,
  SectionHead,
  StatusPill,
  formatDate,
} from "@/components/institutional/Kit";

export default function GetInvolved() {
  const open = useQuery(api.content.listOpportunities, {});
  const all = useQuery(api.content.listOpportunities, { includeClosed: true });
  const closed = (all ?? []).filter(
    (o) => o.status !== "open" || o.deadline < Date.now(),
  );

  return (
    <PageShell>
      <PageIntro
        eyebrow="Get Involved"
        title="Work with the Lab."
        lede="Fellowships, internships, associate researcher positions, policy writing and event participation. Opportunities are published only when approved, with an open application period and a stated deadline."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHead
          eyebrow="Open opportunities"
          title="Applications are open."
          lede="Each call carries its own eligibility, responsibilities, duration and deadline."
        />
        {open === undefined ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading opportunities…</p>
        ) : open.length === 0 ? (
          <div className="mt-6">
            <EmptyList
              title="No opportunity has an open application period."
              body="The Lab publishes calls only when the role is approved and funded. Closed calls remain visible in the archive below so applicants can see the record."
            />
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {open.map((o) => (
              <article key={o._id} className="thin-frame rounded-xl bg-card p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow text-violet">{o.type}</p>
                    <h2 className="mt-2 font-serif-display text-[1.4rem] leading-snug tracking-tight">
                      <Link to={`/get-involved/${o.slug}`} className="hover:text-violet">
                        {o.title}
                      </Link>
                    </h2>
                  </div>
                  <StatusPill status="open" />
                </div>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                  {o.description}
                </p>
                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    {o.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="size-3.5" />
                    Closes {formatDate(o.deadline)}
                  </span>
                  <span>{o.duration}</span>
                </div>
                <Link
                  to={`/get-involved/${o.slug}`}
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet"
                >
                  Read the call and apply
                  <ArrowRight className="size-3.5" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-border/70 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <SectionHead
            eyebrow="Routes into the Lab"
            title="Ten ways to work with the institution."
            lede="Not all are open at once. The Lab publishes calls as roles are approved and resourced."
          />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {OPPORTUNITY_TYPES.map((type) => (
              <div key={type} className="rounded-lg border border-border/70 bg-paper p-4 text-sm">
                {type}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHead
          eyebrow="Archive"
          title="Closed calls and past opportunities."
          lede="Kept public so the record of what the Lab advertised remains checkable."
        />
        {all === undefined ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading the archive…</p>
        ) : closed.length === 0 ? (
          <div className="mt-6">
            <EmptyList
              title="No closed call is recorded yet."
              body="When a call closes, its record stays in the archive with its original deadline and requirements."
            />
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-border/70">
            {closed.map((o) => (
              <li key={o._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <Link to={`/get-involved/${o.slug}`} className="text-sm font-medium hover:text-violet">
                    {o.title}
                  </Link>
                  <p className="text-[11px] text-muted-foreground">
                    {o.type} · closed {formatDate(o.deadline, false)}
                  </p>
                </div>
                <StatusPill status={o.status === "open" ? "closed" : o.status} />
              </li>
            ))}
          </ul>
        )}

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <div className="thin-frame rounded-xl bg-card p-6">
            <h2 className="font-serif-display text-2xl tracking-tight">Contribute commentary</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              The Lab publishes guest commentary in the insights feed. Pitch a piece with a clear
              argument, a policy question and sources.
            </p>
            <Link
              to="/contact?category=General%20enquiry"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet"
            >
              Pitch a piece
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="thin-frame rounded-xl bg-card p-6">
            <h2 className="font-serif-display text-2xl tracking-tight">Attend a convening</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Dialogues, roundtables and public forums are listed with registration once confirmed.
            </p>
            <Link
              to="/events"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-violet"
            >
              See upcoming events
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
