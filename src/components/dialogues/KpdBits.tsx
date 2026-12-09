import { useState } from "react";
import { Link } from "react-router";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CalendarDays, Check, Clock, MapPin, UserRound, X } from "lucide-react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EASE } from "@/lib/motion";
import { PROGRAMME_FORMATS, TRACKS, EVENT, PROPOSED_SESSIONS } from "@/lib/dialogues/content";
import { cn } from "@/lib/utils";
import { kpdButtonGreen, kpdInput, kpdLabel } from "./KpdShell";
import { toast } from "sonner";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export interface SpeakerRow {
  _id: string;
  slug: string;
  name: string;
  designation: string;
  organisation: string;
  category: string;
  bio: string;
  background?: string;
  interests: string[];
  publications: string[];
  photoUrl?: string;
  links: { label: string; url: string }[];
  sessionSlugs: string[];
  themeSlugs: string[];
  featured: boolean;
  published: boolean;
  confirmation: string;
}

export interface SessionRow {
  _id: string;
  slug: string;
  title: string;
  subtitle?: string;
  description: string;
  format: string;
  themeSlug?: string;
  dayLabel?: string;
  startTime?: string;
  endTime?: string;
  room?: string;
  objectives: string[];
  policyQuestions: string[];
  materials: { label: string; url: string }[];
  status: string;
  updated: boolean;
  order: number;
  published: boolean;
  speakerIds: string[];
  moderatorId?: string;
  moderator?: SpeakerRow | null;
  speakers: SpeakerRow[];
}

export interface ThemeRow {
  _id: string;
  slug: string;
  track: number;
  title: string;
  shortTitle: string;
  summary: string;
  context?: string;
  guidingQuestion: string;
  topics: string[];
  questions: string[];
  order: number;
}

/* ------------------------------------------------------------------ */
/* Data helpers                                                        */
/* ------------------------------------------------------------------ */

export function useEditionView() {
  const edition = useQuery(api.dialogues.edition, {});
  return {
    loading: edition === undefined,
    edition: edition ?? null,
    dateLabel: edition?.dateLabel ?? EVENT.dateLabel,
    venueLabel: edition?.venue ?? EVENT.venueLabel,
    registrationOpen: edition ? edition.registrationOpen : true,
    registrationLabel: edition?.registrationStatusLabel ?? EVENT.registrationLabel,
    programmePublished: edition?.programmePublished ?? false,
    programmeNote: edition?.programmeNote ?? "The programme is provisional until published here.",
  };
}

export function useThemes(): ThemeRow[] {
  const rows = useQuery(api.dialogues.themes, {});
  return (rows ?? []) as unknown as ThemeRow[];
}

/** Themes from the database, or the reviewed editorial defaults when none are published. */
export function useThemeContent() {
  const rows = useThemes();
  if (rows.length > 0) return rows;
  return TRACKS.map((t, i) => ({ ...t, _id: `fallback-${i}`, order: t.track })) as ThemeRow[];
}

export function useSpeakers(): SpeakerRow[] | undefined {
  const rows = useQuery(api.dialogues.speakers, {});
  return rows as unknown as SpeakerRow[] | undefined;
}

export function useSessions(): SessionRow[] | undefined {
  const rows = useQuery(api.dialogues.sessions, {});
  return rows as unknown as SessionRow[] | undefined;
}

/** Provenance label so readers know which programme they are looking at. */
export function useProgrammeView() {
  const { programmePublished, programmeNote, loading } = useEditionView();
  const sessions = useSessions();
  const live = (sessions ?? []).length > 0;
  return {
    loading,
    live,
    published: programmePublished && live,
    note: programmeNote,
    sessions: live ? (sessions as SessionRow[]) : [],
    architecture: PROPOSED_SESSIONS,
  };
}

/* ------------------------------------------------------------------ */
/* Small visual pieces                                                 */
/* ------------------------------------------------------------------ */

export function TrackPill({ track }: { track: number }) {
  return (
    <span className="kpd-display inline-flex items-center gap-1.5 border border-[#1A8F52]/30 bg-[#33CC7A]/10 px-2 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#137a45] uppercase">
      Track {String(track).padStart(2, "0")}
    </span>
  );
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "green" | "navy" | "sand" | "amber";
}) {
  const tones = {
    neutral: "border-[#172C42]/15 bg-[#172C42]/[0.04] text-[#172C42]/70",
    green: "border-[#1A8F52]/30 bg-[#33CC7A]/12 text-[#137a45]",
    navy: "border-[#172C42]/25 bg-[#172C42] text-[#FAF6F0]",
    sand: "border-[#b9a98f]/40 bg-[#EFE7DC] text-[#6b5a3e]",
    amber: "border-[#b07d1f]/30 bg-[#f6e7c8] text-[#7d5713]",
  };
  return (
    <span
      className={cn(
        "kpd-display inline-flex items-center gap-1 border px-2 py-1 text-[10px] font-semibold tracking-[0.12em] uppercase",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

export function TrackCard({ theme, index }: { theme: ThemeRow; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.45, delay: (index % 3) * 0.06, ease: EASE }}
    >
      <Link
        to={`/dialogues/themes/${theme.slug}`}
        className="group flex h-full flex-col border border-[#172C42]/12 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#1A8F52]/45 hover:bg-[#FAF6F0]"
      >
        <div className="flex items-start justify-between">
          <TrackPill track={theme.track} />
          <ArrowUpRight className="size-4 text-[#172C42]/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1A8F52]" />
        </div>
        <h3 className="kpd-display mt-4 text-[17px] leading-snug font-semibold text-[#172C42]">{theme.title}</h3>
        <p className="mt-2.5 flex-1 text-[13.5px] leading-relaxed text-[#172C42]/65">{theme.summary}</p>
        <p className="mt-5 border-t border-[#172C42]/10 pt-3 text-[11.5px] leading-snug text-[#172C42]/50 italic">
          “{theme.guidingQuestion}”
        </p>
      </Link>
    </motion.div>
  );
}

export function SpeakerCard({ speaker }: { speaker: SpeakerRow }) {
  return (
    <SpeakerDialog speaker={speaker}>
      <button
        type="button"
        className="group flex h-full w-full flex-col border border-[#172C42]/12 bg-white text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#1A8F52]/40"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#EFE7DC]">
          {speaker.photoUrl ? (
            <img
              src={speaker.photoUrl}
              alt={speaker.name}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              loading="lazy"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-[#172C42]/[0.04]">
              <span className="kpd-display text-4xl font-semibold text-[#172C42]/15">
                {speaker.name
                  .split(" ")
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join("")}
              </span>
            </div>
          )}
          <span className="absolute left-3 top-3">
            <Pill tone="green">{speaker.category}</Pill>
          </span>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="kpd-display text-[15px] font-semibold text-[#172C42]">{speaker.name}</p>
          <p className="mt-1 text-[12.5px] leading-snug text-[#172C42]/60">{speaker.designation}</p>
          <p className="mt-0.5 text-[12px] text-[#172C42]/45">{speaker.organisation}</p>
          <span className="kpd-display mt-auto flex items-center gap-1 pt-4 text-[11px] font-semibold tracking-[0.08em] text-[#1A8F52] uppercase">
            Profile <ArrowRight className="size-3" />
          </span>
        </div>
      </button>
    </SpeakerDialog>
  );
}

export function SpeakerDialog({ speaker, children }: { speaker: SpeakerRow; children: React.ReactNode }) {
  const themes = useThemeContent();
  const themeNames = speaker.themeSlugs
    .map((s) => themes.find((t) => t.slug === s)?.shortTitle)
    .filter(Boolean);
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto border-[#172C42]/15 bg-[#FAF6F0] p-0 sm:max-w-2xl">
        <div className="grid gap-0 sm:grid-cols-[220px_1fr]">
          <div className="relative aspect-[4/5] bg-[#EFE7DC] sm:aspect-auto">
            {speaker.photoUrl ? (
              <img src={speaker.photoUrl} alt={speaker.name} className="size-full object-cover" />
            ) : (
              <div className="flex size-full min-h-52 items-center justify-center">
                <span className="kpd-display text-5xl font-semibold text-[#172C42]/15">
                  {speaker.name
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")}
                </span>
              </div>
            )}
          </div>
          <div className="p-6">
            <DialogHeader className="text-left">
              <p className="kpd-eyebrow text-[#1A8F52]">{speaker.category}</p>
              <DialogTitle className="kpd-display mt-2 text-xl font-semibold text-[#172C42]">{speaker.name}</DialogTitle>
              <DialogDescription className="mt-1 text-[13px] text-[#172C42]/60">
                {speaker.designation}
                {speaker.organisation ? ` · ${speaker.organisation}` : ""}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              <p className="text-[13.5px] leading-relaxed text-[#172C42]/80 whitespace-pre-line">{speaker.bio}</p>
              {speaker.background && (
                <div>
                  <p className="kpd-eyebrow text-[#172C42]/45">Professional background</p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#172C42]/70 whitespace-pre-line">{speaker.background}</p>
                </div>
              )}
              {speaker.interests.length > 0 && (
                <div>
                  <p className="kpd-eyebrow text-[#172C42]/45">Research and policy interests</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {speaker.interests.map((i) => (
                      <Pill key={i}>{i}</Pill>
                    ))}
                  </div>
                </div>
              )}
              {themeNames.length > 0 && (
                <p className="text-[12px] text-[#172C42]/50">Tracks: {themeNames.join(" · ")}</p>
              )}
              {speaker.links.length > 0 && (
                <div className="flex flex-wrap gap-3 border-t border-[#172C42]/10 pt-3">
                  {speaker.links.map((l) => (
                    <a
                      key={l.url}
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[12.5px] font-semibold text-[#1A8F52] underline underline-offset-4"
                    >
                      {l.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function SessionDialog({ session, children }: { session: SessionRow; children: React.ReactNode }) {
  const theme = useThemeContent().find((t) => t.slug === session.themeSlug);
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-h-[88vh] max-w-3xl overflow-y-auto border-[#172C42]/15 bg-[#FAF6F0] p-0">
        <div className="border-b border-[#172C42]/10 bg-[#172C42] px-6 py-6 text-[#FAF6F0]">
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="green">{PROGRAMME_FORMATS[session.format] ?? session.format}</Pill>
            {session.status !== "confirmed" && <Pill tone="sand">Provisional</Pill>}
            {session.updated && <Pill tone="amber">Updated</Pill>}
          </div>
          <DialogHeader className="mt-3 text-left">
            <DialogTitle className="kpd-display text-xl leading-snug font-semibold sm:text-2xl">{session.title}</DialogTitle>
            {session.subtitle && <DialogDescription className="text-[#FAF6F0]/65">{session.subtitle}</DialogDescription>}
          </DialogHeader>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-[#FAF6F0]/70">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="size-3.5" /> {session.dayLabel ?? "Date to be confirmed"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" />
              {session.startTime ? `${session.startTime}${session.endTime ? `–${session.endTime}` : ""}` : "Time to be confirmed"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" /> {session.room ?? "Room to be confirmed"}
            </span>
          </div>
        </div>
        <div className="space-y-5 px-6 py-6">
          <p className="text-[14px] leading-relaxed text-[#172C42]/80">{session.description}</p>
          {theme && (
            <p className="border-l-2 border-[#1A8F52] pl-3 text-[12.5px] text-[#172C42]/60">
              Track {theme.track}: {theme.title}
            </p>
          )}
          {session.objectives.length > 0 && (
            <div>
              <p className="kpd-eyebrow text-[#1A8F52]">Session objectives</p>
              <ul className="mt-2 space-y-1.5">
                {session.objectives.map((o) => (
                  <li key={o} className="flex gap-2 text-[13px] text-[#172C42]/75">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-[#1A8F52]" /> {o}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {session.policyQuestions.length > 0 && (
            <div>
              <p className="kpd-eyebrow text-[#1A8F52]">Policy questions</p>
              <ul className="mt-2 space-y-1.5">
                {session.policyQuestions.map((q) => (
                  <li key={q} className="text-[13px] leading-relaxed text-[#172C42]/75">
                    — {q}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(session.moderator || session.speakers.length > 0) && (
            <div className="grid gap-4 border-t border-[#172C42]/10 pt-4 sm:grid-cols-2">
              {session.moderator && (
                <div>
                  <p className="kpd-eyebrow text-[#172C42]/45">Moderator</p>
                  <p className="mt-1.5 text-[13px] font-semibold text-[#172C42]">{session.moderator.name}</p>
                  <p className="text-[12px] text-[#172C42]/55">
                    {session.moderator.designation} · {session.moderator.organisation}
                  </p>
                </div>
              )}
              {session.speakers.length > 0 && (
                <div>
                  <p className="kpd-eyebrow text-[#172C42]/45">Contributors</p>
                  <ul className="mt-1.5 space-y-1.5">
                    {session.speakers.map((s) => (
                      <li key={s._id} className="text-[12.5px] text-[#172C42]/70">
                        <span className="font-semibold text-[#172C42]">{s.name}</span> — {s.designation}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
          {session.materials.length > 0 && (
            <div className="border-t border-[#172C42]/10 pt-4">
              <p className="kpd-eyebrow text-[#172C42]/45">Session materials</p>
              <ul className="mt-2 space-y-1">
                {session.materials.map((m) => (
                  <li key={m.url}>
                    <a href={m.url} target="_blank" rel="noreferrer" className="text-[13px] font-semibold text-[#1A8F52]">
                      {m.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/* Newsletter                                                          */
/* ------------------------------------------------------------------ */

/** Real subscription form, used across the event pages. */
export function NewsletterPanel({ tone = "navy" }: { tone?: "navy" | "light" }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [consent, setConsent] = useState(false);
  const [saving, setSaving] = useState(false);
  const subscribe = useMutation(api.dialogues.subscribe);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      toast.error("Please confirm consent to receive updates.");
      return;
    }
    setSaving(true);
    try {
      const result = await subscribe({
        name: name.trim() || undefined,
        email,
        organisation: organisation.trim() || undefined,
        interests: [],
        consent,
      });
      toast.success(result.status === "updated" ? "Your preferences are updated." : "You are on the list.");
      setName("");
      setEmail("");
      setOrganisation("");
      setConsent(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not subscribe. Try again.");
    } finally {
      setSaving(false);
    }
  }

  const labelClass = tone === "navy" ? "text-[#FAF6F0]/55" : "text-[#172C42]/55";
  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={cn(kpdLabel, labelClass)} htmlFor="kpd-sub-name">
            Name
          </label>
          <input
            id="kpd-sub-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={cn(kpdInput, tone === "navy" && "border-white/15 bg-white/5 text-[#FAF6F0] placeholder:text-[#FAF6F0]/30")}
            placeholder="Your name"
          />
        </div>
        <div>
          <label className={cn(kpdLabel, labelClass)} htmlFor="kpd-sub-email">
            Email *
          </label>
          <input
            id="kpd-sub-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={cn(kpdInput, tone === "navy" && "border-white/15 bg-white/5 text-[#FAF6F0] placeholder:text-[#FAF6F0]/30")}
            placeholder="you@organisation.org"
          />
        </div>
      </div>
      <div>
        <label className={cn(kpdLabel, labelClass)} htmlFor="kpd-sub-org">
          Organisation (optional)
        </label>
        <input
          id="kpd-sub-org"
          value={organisation}
          onChange={(e) => setOrganisation(e.target.value)}
          className={cn(kpdInput, tone === "navy" && "border-white/15 bg-white/5 text-[#FAF6F0] placeholder:text-[#FAF6F0]/30")}
          placeholder="Institution, firm or university"
        />
      </div>
      <label className={cn("flex items-start gap-2.5 text-[12px]", tone === "navy" ? "text-[#FAF6F0]/65" : "text-[#172C42]/65")}>
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#1A8F52]" />
        I consent to receive Kenya Policy Dialogues updates from the Kenya Policy &amp; Governance Lab. I can unsubscribe at any time.
      </label>
      <button type="submit" disabled={saving} className={kpdButtonGreen}>
        {saving ? "Submitting…" : "Stay part of the conversation"}
        <ArrowRight className="size-3.5" />
      </button>
    </form>
  );
}

export function Tbc({ children = "To be confirmed" }: { children?: React.ReactNode }) {
  return <span className="inline-flex items-center gap-1 border border-dashed border-[#172C42]/25 px-2 py-1 text-[11px] text-[#172C42]/55">{children}</span>;
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="border border-dashed border-[#172C42]/20 bg-white/60 px-6 py-12 text-center">
      <p className="kpd-display text-[15px] font-semibold text-[#172C42]">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-[13px] leading-relaxed text-[#172C42]/60">{body}</p>
    </div>
  );
}
