import { Link, useParams } from "react-router";
import { useQuery } from "convex/react";
import { ArrowLeft, ExternalLink, Mail } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell } from "@/components/SiteChrome";
import { Chip, EmptyList } from "@/components/institutional/Kit";
import NotFound from "./NotFound";

export default function PersonDetail() {
  const { slug = "" } = useParams();
  const person = useQuery(api.content.getPerson, { slug });
  const publications = useQuery(api.content.listPublications, {
    author: person?.name,
    limit: 6,
  });

  if (person === null) return <NotFound />;
  if (person === undefined) {
    return (
      <PageShell>
        <p className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-muted-foreground">
          Loading the profile…
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Link
          to="/people"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet"
        >
          <ArrowLeft className="size-3.5" />
          People directory
        </Link>

        <header className="mt-6 grid gap-6 border-b border-border/70 pb-8 sm:grid-cols-[auto_1fr] sm:items-start">
          {person.photoUrl ? (
            <img
              src={person.photoUrl}
              alt={person.name}
              className="size-28 rounded-xl object-cover"
            />
          ) : (
            <span className="grid size-28 place-items-center rounded-xl bg-violet/10 font-serif-display text-4xl text-violet">
              {person.name.slice(0, 1)}
            </span>
          )}
          <div>
            <p className="eyebrow text-violet">{person.role}</p>
            <h1 className="mt-2 font-serif-display text-4xl leading-tight tracking-tight">
              {person.name}
            </h1>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-foreground/85">
              {person.bio}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
              {person.email && (
                <a
                  href={`mailto:${person.email}`}
                  className="inline-flex items-center gap-1.5 text-violet"
                >
                  <Mail className="size-4" />
                  {person.email}
                </a>
              )}
              {person.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-violet"
                >
                  <ExternalLink className="size-3.5" />
                  {link.label}
                </a>
              ))}
            </div>
          </div>
        </header>

        <div className="grid gap-8 py-8 md:grid-cols-[1.5fr_1fr]">
          <div className="space-y-8">
            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Areas of expertise</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {person.expertise.length ? (
                  person.expertise.map((area) => <Chip key={area}>{area}</Chip>)
                ) : (
                  <p className="text-sm text-muted-foreground">Not recorded.</p>
                )}
              </div>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Research interests</h2>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {person.interests.length ? (
                  person.interests.map((area) => <Chip key={area}>{area}</Chip>)
                ) : (
                  <p className="text-sm text-muted-foreground">Not recorded.</p>
                )}
              </div>
            </section>

            <section>
              <h2 className="font-serif-display text-2xl tracking-tight">Publications</h2>
              {publications === undefined ? (
                <p className="mt-3 text-sm text-muted-foreground">Loading publications…</p>
              ) : publications.length === 0 ? (
                <div className="mt-3">
                  <EmptyList
                    title="No publication record names this person yet."
                    body="Publications are linked to authors by name at publication time."
                  />
                </div>
              ) : (
                <ul className="mt-3 divide-y divide-border/70">
                  {publications.map((p) => (
                    <li key={p._id} className="py-3">
                      <Link to={`/publications/${p.slug}`} className="group block">
                        <p className="text-[15px] font-medium group-hover:text-violet">
                          {p.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">{p.type}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <aside className="space-y-4">
            {(person.qualifications || person.affiliations) && (
              <div className="thin-frame rounded-xl bg-card p-5">
                <p className="eyebrow text-violet-soft">Recorded on approval</p>
                {person.qualifications && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold text-foreground">Qualifications</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                      {person.qualifications}
                    </p>
                  </div>
                )}
                {person.affiliations && (
                  <div className="mt-3">
                    <p className="text-xs font-semibold text-foreground">Affiliations</p>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                      {person.affiliations}
                    </p>
                  </div>
                )}
              </div>
            )}
            <div className="rounded-xl border border-dashed border-border bg-card/60 p-5">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Profile details are published only where the person has approved them. The Lab does
                not publish unverified credentials, affiliations or appointments.
              </p>
            </div>
            <Link
              to="/contact?category=Media%20enquiry"
              className="inline-flex text-sm font-semibold text-violet"
            >
              Request an interview
            </Link>
          </aside>
        </div>
      </div>
    </PageShell>
  );
}
