import { useState } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { ArrowRight } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { PEOPLE_TIERS } from "@/lib/institution";
import { Chip, EmptyList } from "@/components/institutional/Kit";
import { cn } from "@/lib/utils";

export default function People() {
  const people = useQuery(api.content.listPeople, {});
  const [tier, setTier] = useState("all");

  const rows = (people ?? []).filter((p) => tier === "all" || p.tier === tier);
  const tiers = PEOPLE_TIERS.filter((t) => (people ?? []).some((p) => p.tier === t.id));

  return (
    <PageShell>
      <PageIntro
        eyebrow="People"
        title="The Lab's research network."
        lede="Leadership, programme directors, fellows, associates and contributors. Profiles are published only for confirmed appointments, with the role the person actually holds."
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {people === undefined ? (
          <p className="text-sm text-muted-foreground">Loading the directory…</p>
        ) : people.length === 0 ? (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
            <EmptyList
              title="The public directory opens with confirmed appointments."
              body="The Lab does not publish assumed, honorary or interim appointments. Confirmed leadership, programme directors, fellows and advisory council members appear here with their role, expertise and, where approved, contact details."
            />
            <div className="thin-frame rounded-xl bg-card p-6">
              <p className="eyebrow text-violet-soft">Structure</p>
              <h2 className="mt-2 font-serif-display text-2xl tracking-tight">
                Institutional governance
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {[
                  "Founder and executive leadership",
                  "Executive director or equivalent institutional leadership",
                  "Research and policy leadership",
                  "Programme directors",
                  "Research fellows and associates",
                  "Advisory council",
                  "Contributors and visiting researchers",
                ].map((role) => (
                  <li key={role} className="flex gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-violet/50" />
                    {role}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                The{" "}
                <Link to="/policies/governance" className="underline">
                  governance framework
                </Link>{" "}
                describes how these roles are appointed and held accountable.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setTier("all")}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                  tier === "all"
                    ? "border-violet bg-violet text-paper"
                    : "border-border text-foreground/70 hover:border-violet/40",
                )}
              >
                All ({people.length})
              </button>
              {tiers.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTier(t.id)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
                    tier === t.id
                      ? "border-violet bg-violet text-paper"
                      : "border-border text-foreground/70 hover:border-violet/40",
                  )}
                >
                  {t.title} ({(people ?? []).filter((p) => p.tier === t.id).length})
                </button>
              ))}
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map((person) => (
                <article key={person._id} className="thin-frame flex flex-col rounded-xl bg-card p-5">
                  <div className="flex items-center gap-3">
                    {person.photoUrl ? (
                      <img
                        src={person.photoUrl}
                        alt={person.name}
                        loading="lazy"
                        className="size-14 rounded-full object-cover"
                      />
                    ) : (
                      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-violet/10 font-serif-display text-xl text-violet">
                        {person.name.slice(0, 1)}
                      </span>
                    )}
                    <div>
                      <h2 className="text-[15px] leading-tight font-semibold tracking-tight">
                        <Link to={`/people/${person.slug}`} className="hover:text-violet">
                          {person.name}
                        </Link>
                      </h2>
                      <p className="mt-0.5 text-xs text-muted-foreground">{person.role}</p>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-3 flex-1 text-[13px] leading-relaxed text-muted-foreground">
                    {person.bio}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {person.expertise.slice(0, 3).map((area) => (
                      <Chip key={area}>{area}</Chip>
                    ))}
                  </div>
                  <Link
                    to={`/people/${person.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-violet"
                  >
                    Open profile
                    <ArrowRight className="size-3.5" />
                  </Link>
                </article>
              ))}
            </div>
          </>
        )}

        <div className="mt-12 rounded-xl border border-border/70 bg-card p-6">
          <h2 className="font-serif-display text-2xl tracking-tight">Join the network</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            The Lab appoints research fellows, associates, interns and guest contributors through
            published calls. Open opportunities carry their own eligibility and deadline.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/get-involved"
              className="inline-flex items-center gap-1 text-sm font-semibold text-violet"
            >
              See open opportunities
              <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/policies/research-independence"
              className="inline-flex items-center gap-1 text-sm font-semibold text-violet"
            >
              Read the independence statement
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
