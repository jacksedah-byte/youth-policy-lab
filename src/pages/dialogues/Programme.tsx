import { useMemo, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Download, Filter, Search, SlidersHorizontal } from "lucide-react";
import { KpdIntro, KpdSection, KpdShell, kpdButtonGhost, kpdButtonPrimary, kpdInput } from "@/components/dialogues/KpdShell";
import { Pill, SessionDialog, useProgrammeView, useThemeContent } from "@/components/dialogues/KpdBits";
import type { SessionRow } from "@/components/dialogues/KpdBits";
import { PROGRAMME_FORMATS } from "@/lib/dialogues/content";
import { cn } from "@/lib/utils";

export default function DialoguesProgramme() {
  const programme = useProgrammeView();
  const themes = useThemeContent();
  const [theme, setTheme] = useState("all");
  const [format, setFormat] = useState("all");
  const [query, setQuery] = useState("");

  const sessions = programme.sessions;

  const days = useMemo(() => {
    const set = new Set<string>();
    for (const s of sessions) if (s.dayLabel) set.add(s.dayLabel);
    return Array.from(set);
  }, [sessions]);
  const [day, setDay] = useState("all");

  const filtered = useMemo(
    () =>
      sessions
        .filter((s) => (theme === "all" ? true : s.themeSlug === theme))
        .filter((s) => (format === "all" ? true : s.format === format))
        .filter((s) => (day === "all" ? true : s.dayLabel === day))
        .filter((s) => {
          if (!query.trim()) return true;
          const q = query.toLowerCase();
          return [s.title, s.description, ...s.speakers.map((x) => x.name)].some((v) => v.toLowerCase().includes(q));
        }),
    [sessions, theme, format, day, query],
  );

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="Programme"
        title={programme.published ? "The programme for the inaugural edition." : "The proposed programme architecture."}
        lede={
          programme.published
            ? "Sessions, timings and contributors appear here as they are confirmed. Expand any session for objectives, policy questions and participant details."
            : "The inaugural edition is being programmed. The structure below sets out the proposed sessions; it is provisional and not an announcement of confirmed speakers, times or venues."
        }
        meta={
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone={programme.published ? "green" : "sand"}>{programme.published ? "Published" : "Provisional"}</Pill>
            <Pill>{sessions.length > 0 ? `${sessions.length} sessions published` : "7 proposed sessions"}</Pill>
            <button
              type="button"
              onClick={() => window.print()}
              className="kpd-display inline-flex items-center gap-1.5 border border-[#FAF6F0]/30 px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.1em] text-[#FAF6F0] uppercase transition-colors hover:border-[#33CC7A] hover:text-[#33CC7A]"
            >
              <Download className="size-3" /> Print / save as PDF
            </button>
          </div>
        }
      />

      {!programme.published && (
        <div className="border-b border-[#b07d1f]/25 bg-[#f6e7c8]">
          <div className="mx-auto max-w-[1240px] px-4 py-3 text-[12.5px] leading-relaxed text-[#7d5713] sm:px-6 lg:px-8">
            <strong className="font-semibold">Provisional programme.</strong> {programme.note} Sessions are listed in
            proposed order, without confirmed times, rooms or speakers.
          </div>
        </div>
      )}

      <KpdSection tone="paper">
        {programme.live ? (
          <>
            <div className="flex flex-col gap-3 border border-[#172C42]/12 bg-white p-4 lg:flex-row lg:items-center">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="size-4 text-[#172C42]/40" />
                <span className="kpd-eyebrow text-[#172C42]/45">Filter</span>
              </div>
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#172C42]/35" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search sessions or speakers"
                  className={cn(kpdInput, "pl-9")}
                  aria-label="Search sessions"
                />
              </div>
              <select value={theme} onChange={(e) => setTheme(e.target.value)} className={cn(kpdInput, "lg:w-56")} aria-label="Filter by track">
                <option value="all">All tracks</option>
                {themes.map((t) => (
                  <option key={t.slug} value={t.slug}>
                    Track {t.track}: {t.shortTitle}
                  </option>
                ))}
              </select>
              <select value={format} onChange={(e) => setFormat(e.target.value)} className={cn(kpdInput, "lg:w-52")} aria-label="Filter by format">
                <option value="all">All formats</option>
                {Array.from(new Set(sessions.map((s) => s.format))).map((f) => (
                  <option key={f} value={f}>
                    {PROGRAMME_FORMATS[f] ?? f}
                  </option>
                ))}
              </select>
              {days.length > 1 && (
                <select value={day} onChange={(e) => setDay(e.target.value)} className={cn(kpdInput, "lg:w-40")} aria-label="Filter by day">
                  <option value="all">All days</option>
                  {days.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-[#172C42]/45">
              <Filter className="size-3" /> {filtered.length} of {sessions.length} sessions
            </p>

            <div className="mt-6 divide-y divide-[#172C42]/10 border-y border-[#172C42]/10">
              {filtered.map((s) => (
                <ProgrammeRow key={s._id} session={s} />
              ))}
              {filtered.length === 0 && (
                <p className="py-10 text-center text-[13px] text-[#172C42]/55">No sessions match these filters.</p>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-0 divide-y divide-[#172C42]/10 border-y border-[#172C42]/10">
            {programme.architecture.map((s, i) => {
              const track = themes.find((t) => t.slug === s.themeSlug);
              return (
                <div key={s.slug} className="grid gap-3 py-6 md:grid-cols-[150px_1fr_170px] md:gap-6">
                  <div>
                    <p className="kpd-display text-[10.5px] font-semibold tracking-[0.12em] text-[#1A8F52] uppercase">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-snug text-[#172C42]/50">{s.kind}</p>
                  </div>
                  <div>
                    <p className="kpd-display text-[15.5px] leading-snug font-semibold text-[#172C42]">{s.title}</p>
                    <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[#172C42]/60">{s.description}</p>
                    <p className="mt-2 text-[11.5px] text-[#172C42]/40">
                      Time and room to be confirmed · Contributors to be announced
                    </p>
                  </div>
                  <div className="flex flex-wrap items-start gap-2 md:flex-col md:items-end">
                    <Pill>{PROGRAMME_FORMATS[s.format] ?? s.format}</Pill>
                    {track && (
                      <Link to={`/dialogues/themes/${track.slug}`}>
                        <Pill tone="green">
                          Track {track.track}
                        </Pill>
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </KpdSection>

      <KpdSection tone="white">
        <div className="grid gap-6 md:grid-cols-[1fr_1fr]">
          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">How the day works</p>
            <h2 className="kpd-display mt-3 text-xl leading-tight font-semibold text-[#172C42] sm:text-2xl">
              Structured sessions, documented questions.
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[#172C42]/65">
              Each session has stated objectives and policy questions. Panels are moderated, roundtables are closed to
              a working group, and every session includes time for audience questions. Sessions are documented so that
              people who were not in the room can follow the argument.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {Object.entries(PROGRAMME_FORMATS).map(([key, label]) => (
              <div key={key} className="flex items-center gap-2 border border-[#172C42]/10 bg-[#FAF6F0] px-3 py-2">
                <span className="size-1.5 bg-[#33CC7A]" aria-hidden />
                <span className="text-[12px] text-[#172C42]/70">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3 border-t border-[#172C42]/10 pt-6">
          <Link to="/dialogues/register" className={kpdButtonPrimary}>
            Register interest <ArrowRight className="size-4" />
          </Link>
          <Link to="/dialogues/speakers" className={kpdButtonGhost}>
            Speaker directory
          </Link>
          <Link to="/dialogues/resources" className={kpdButtonGhost}>
            Session materials
          </Link>
        </div>
      </KpdSection>
    </KpdShell>
  );
}

function ProgrammeRow({ session }: { session: SessionRow }) {
  const themes = useThemeContent();
  const track = themes.find((t) => t.slug === session.themeSlug);
  return (
    <SessionDialog session={session}>
      <button type="button" className="group grid w-full gap-3 py-5 text-left md:grid-cols-[140px_1fr_200px] md:gap-6">
        <div>
          <p className="kpd-display text-[11px] font-semibold tracking-[0.1em] text-[#172C42] uppercase">
            {session.dayLabel ?? "Day TBC"}
          </p>
          <p className="mt-1 text-[12px] text-[#172C42]/55">
            {session.startTime ? `${session.startTime}${session.endTime ? `–${session.endTime}` : ""}` : "Time TBC"}
          </p>
          <p className="mt-0.5 text-[11.5px] text-[#172C42]/40">{session.room ?? "Room TBC"}</p>
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="green">{PROGRAMME_FORMATS[session.format] ?? session.format}</Pill>
            {session.status !== "confirmed" && <Pill tone="sand">Provisional</Pill>}
            {session.updated && <Pill tone="amber">Updated</Pill>}
          </div>
          <p className="kpd-display mt-2 text-[15px] leading-snug font-semibold text-[#172C42] group-hover:text-[#1A8F52]">
            {session.title}
          </p>
          <p className="mt-1 line-clamp-2 max-w-2xl text-[13px] leading-relaxed text-[#172C42]/60">{session.description}</p>
        </div>
        <div className="flex flex-wrap items-start gap-2 md:flex-col md:items-end">
          {track && <Pill>Track {track.track}</Pill>}
          <span className="kpd-display inline-flex items-center gap-1 text-[10.5px] font-semibold tracking-[0.1em] text-[#172C42]/40 uppercase group-hover:text-[#1A8F52]">
            Session detail <ArrowRight className="size-3" />
          </span>
        </div>
      </button>
    </SessionDialog>
  );
}
