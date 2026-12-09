import { Link, useParams } from "react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { KpdIntro, KpdSection, KpdShell, SectionHead, kpdButtonGhost, kpdButtonPrimary } from "@/components/dialogues/KpdShell";
import {
  EmptyState,
  Pill,
  SessionDialog,
  SpeakerCard,
  TrackCard,
  TrackPill,
  useThemeContent,
} from "@/components/dialogues/KpdBits";
import type { SessionRow, SpeakerRow } from "@/components/dialogues/KpdBits";
import { PROGRAMME_FORMATS } from "@/lib/dialogues/content";

export default function DialoguesThemes() {
  const themes = useThemeContent();

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="Thematic tracks"
        title="Six tracks. One interconnected policy agenda."
        lede="The inaugural edition organises its work into six tracks. Each one carries a guiding question, a set of policy areas and a documentation commitment. None of them stands alone."
      />

      <KpdSection tone="paper">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((t, i) => (
            <TrackCard key={t.slug} theme={t} index={i} />
          ))}
        </div>
      </KpdSection>

      <KpdSection tone="navy">
        <SectionHead
          light
          eyebrow="How the tracks connect"
          title="Cross-cutting questions, deliberately repeated."
          lede="The same questions reappear across tracks: who is accountable, who is included, what evidence exists and what can be implemented. That repetition is the method."
        />
        <div className="mt-8 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Accountability", "Who answers for decisions, and through which mechanism?"],
            ["Distribution", "Who gains, who bears the cost, and how is that measured?"],
            ["Capability", "Do institutions have the mandate, money and skills to deliver?"],
            ["Evidence", "What is known, what is contested, and what remains unmeasured?"],
          ].map(([title, body]) => (
            <div key={title} className="bg-[#172C42] p-5">
              <p className="kpd-display text-[13px] font-semibold text-[#FAF6F0]">{title}</p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#FAF6F0]/55">{body}</p>
            </div>
          ))}
        </div>
      </KpdSection>

      <section className="bg-[#FAF6F0]">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="kpd-display max-w-xl text-lg leading-snug font-semibold text-[#172C42]">
            See how the tracks become sessions, or register your interest.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/dialogues/programme" className={kpdButtonGhost}>
              Programme
            </Link>
            <Link to="/dialogues/register" className={kpdButtonPrimary}>
              Register interest <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>
    </KpdShell>
  );
}

export function DialogueThemeDetail() {
  const { slug = "" } = useParams();
  const themes = useThemeContent();
  const theme = themes.find((t) => t.slug === slug);
  const sessions = useQuery(api.dialogues.sessions, {}) as unknown as SessionRow[] | undefined;
  const speakers = useQuery(api.dialogues.speakers, {}) as unknown as SpeakerRow[] | undefined;
  const resources = useQuery(api.dialogues.resources, {}) ?? [];

  if (!theme) {
    return (
      <KpdShell>
        <KpdIntro eyebrow="Thematic tracks" title="Track not found." lede="This track does not exist, or has not been published." />
        <KpdSection tone="paper">
          <Link to="/dialogues/themes" className={kpdButtonPrimary}>
            <ArrowLeft className="size-4" /> All tracks
          </Link>
        </KpdSection>
      </KpdShell>
    );
  }

  const relatedSessions = (sessions ?? []).filter((s) => s.themeSlug === theme.slug);
  const relatedSpeakers = (speakers ?? []).filter(
    (s) => s.themeSlugs.includes(theme.slug) || relatedSessions.some((ses) => ses.speakerIds.includes(s._id)),
  );
  const relatedResources = resources.filter((r) => r.themeSlug === theme.slug);
  const next = themes[(themes.findIndex((t) => t.slug === theme.slug) + 1) % themes.length];

  return (
    <KpdShell>
      <KpdIntro
        eyebrow={`Track ${String(theme.track).padStart(2, "0")}`}
        title={theme.title}
        lede={theme.summary}
        meta={
          <div className="flex flex-wrap gap-2">
            <Pill tone="green">{theme.topics.length} policy areas</Pill>
            <Pill tone="sand">{relatedSessions.length} published session{relatedSessions.length === 1 ? "" : "s"}</Pill>
          </div>
        }
      />

      <KpdSection tone="paper">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div>
            <p className="kpd-eyebrow text-[#172C42]/45">Context and policy relevance</p>
            <p className="mt-3 text-[14.5px] leading-relaxed text-[#172C42]/78">{theme.context ?? theme.summary}</p>

            <div className="mt-9 border-l-2 border-[#1A8F52] pl-5">
              <p className="kpd-eyebrow text-[#1A8F52]">Guiding question</p>
              <p className="kpd-display mt-2 text-[19px] leading-snug font-medium text-[#172C42]">{theme.guidingQuestion}</p>
            </div>

            <div className="mt-9">
              <p className="kpd-eyebrow text-[#172C42]/45">Key questions</p>
              <ol className="mt-3 space-y-2.5">
                {theme.questions.map((q, i) => (
                  <li key={q} className="flex gap-3 text-[13.5px] leading-relaxed text-[#172C42]/75">
                    <span className="kpd-display text-[11px] font-semibold text-[#1A8F52]">{String(i + 1).padStart(2, "0")}</span>
                    {q}
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-9">
              <p className="kpd-eyebrow text-[#172C42]/45">Policy areas in this track</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {theme.topics.map((t) => (
                  <Pill key={t}>{t}</Pill>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-4">
            <div className="border border-[#172C42]/12 bg-white p-5">
              <p className="kpd-eyebrow text-[#172C42]/45">Related sessions</p>
              {relatedSessions.length > 0 ? (
                <ul className="mt-3 space-y-3">
                  {relatedSessions.map((s) => (
                    <li key={s._id}>
                      <SessionDialog session={s}>
                        <button type="button" className="group w-full text-left">
                          <p className="kpd-display text-[13px] leading-snug font-semibold text-[#172C42] group-hover:text-[#1A8F52]">
                            {s.title}
                          </p>
                          <p className="mt-1 text-[11.5px] text-[#172C42]/50">
                            {PROGRAMME_FORMATS[s.format] ?? s.format} · {s.dayLabel ?? "Date to be confirmed"}
                          </p>
                        </button>
                      </SessionDialog>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[12.5px] leading-relaxed text-[#172C42]/55">
                  No session for this track has been published yet. The programme is provisional.
                </p>
              )}
            </div>

            <div className="border border-[#172C42]/12 bg-white p-5">
              <p className="kpd-eyebrow text-[#172C42]/45">Confirmed contributors</p>
              {relatedSpeakers.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {relatedSpeakers.map((s) => (
                    <li key={s._id} className="text-[12.5px] text-[#172C42]/70">
                      <span className="font-semibold text-[#172C42]">{s.name}</span> — {s.designation}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[12.5px] leading-relaxed text-[#172C42]/55">
                  Contributors are published only when confirmation is approved.
                </p>
              )}
              <Link to="/dialogues/speakers" className="kpd-display mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A8F52] uppercase">
                Speaker directory <ArrowUpRight className="size-3" />
              </Link>
            </div>

            <div className="border border-[#172C42]/12 bg-white p-5">
              <p className="kpd-eyebrow text-[#172C42]/45">Research and publications</p>
              {relatedResources.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {relatedResources.map((r) => (
                    <li key={r._id}>
                      <p className="text-[12.5px] font-semibold text-[#172C42]">{r.title}</p>
                      <p className="text-[11.5px] text-[#172C42]/50">{r.category}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[12.5px] leading-relaxed text-[#172C42]/55">
                  Background papers for this track are not yet published in the knowledge centre.
                </p>
              )}
              <Link to="/dialogues/resources" className="kpd-display mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A8F52] uppercase">
                Knowledge centre <ArrowUpRight className="size-3" />
              </Link>
            </div>

            <div className="border border-[#172C42]/12 bg-[#EFE7DC] p-5">
              <p className="kpd-eyebrow text-[#6b5a3e]">Related policy developments</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#6b5a3e]">
                Verified Kenyan policy records are held in the Lab's policy tracker. This track's session notes will
                cite records directly when published.
              </p>
              <Link to="/policy-tracker" className="kpd-display mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-[#137a45] uppercase">
                Open the tracker <ArrowUpRight className="size-3" />
              </Link>
            </div>
          </aside>
        </div>
      </KpdSection>

      {relatedSpeakers.length > 0 && (
        <KpdSection tone="white">
          <SectionHead eyebrow="Contributors" title={`Confirmed voices on ${theme.shortTitle.toLowerCase()}.`} />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedSpeakers.map((s) => (
              <SpeakerCard key={s._id} speaker={s} />
            ))}
          </div>
        </KpdSection>
      )}

      <KpdSection tone="paper">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <TrackPill track={next.track} />
            <div>
              <p className="kpd-eyebrow text-[#172C42]/40">Next track</p>
              <p className="kpd-display text-[14px] font-semibold text-[#172C42]">{next.title}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/dialogues/themes" className={kpdButtonGhost}>
              All tracks
            </Link>
            <Link to={`/dialogues/themes/${next.slug}`} className={kpdButtonPrimary}>
              Continue <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </KpdSection>

      {relatedResources.length === 0 && relatedSpeakers.length === 0 && (
        <KpdSection tone="white">
          <EmptyState
            title="This track is still being populated."
            body="Sessions, contributors and background papers for this track appear here once they are approved and published."
          />
        </KpdSection>
      )}
    </KpdShell>
  );
}
