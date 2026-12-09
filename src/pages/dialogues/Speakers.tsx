import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { Link } from "react-router";
import { KpdIntro, KpdSection, KpdShell, kpdButtonGhost, kpdInput } from "@/components/dialogues/KpdShell";
import { EmptyState, SpeakerCard, useSpeakers } from "@/components/dialogues/KpdBits";
import { SPEAKER_CATEGORIES } from "@/lib/dialogues/content";
import { cn } from "@/lib/utils";

export default function DialoguesSpeakers() {
  const speakers = useSpeakers();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const confirmed = speakers ?? [];
  const categories = useMemo(() => {
    const found = new Set(confirmed.map((s) => s.category));
    return SPEAKER_CATEGORIES.filter((c) => found.has(c));
  }, [confirmed]);

  const filtered = useMemo(
    () =>
      confirmed
        .filter((s) => (category === "all" ? true : s.category === category))
        .filter((s) => {
          if (!query.trim()) return true;
          const q = query.toLowerCase();
          return [s.name, s.organisation, s.designation, ...s.interests].some((v) => v.toLowerCase().includes(q));
        }),
    [confirmed, category, query],
  );

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="Speakers and contributors"
        title="The people in the room."
        lede="Keynote speakers, panellists, moderators, researchers and institutional representatives contributing to the inaugural edition. Profiles appear only after participation is confirmed and approved for publication."
        meta={
          <div className="flex flex-wrap gap-3">
            <a
              href="/dialogues/speaker-information-sheet.txt"
              download
              className="kpd-display inline-flex items-center gap-1.5 border border-[#FAF6F0]/30 px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.1em] text-[#FAF6F0] uppercase transition-colors hover:border-[#33CC7A] hover:text-[#33CC7A]"
            >
              <Download className="size-3" /> Speaker information sheet
            </a>
            <a
              href="/dialogues/media-kit.txt"
              download
              className="kpd-display inline-flex items-center gap-1.5 border border-[#FAF6F0]/30 px-3 py-1.5 text-[10.5px] font-semibold tracking-[0.1em] text-[#FAF6F0] uppercase transition-colors hover:border-[#33CC7A] hover:text-[#33CC7A]"
            >
              <Download className="size-3" /> Media kit
            </a>
          </div>
        }
      />

      <KpdSection tone="paper">
        {confirmed.length > 0 ? (
          <>
            <div className="flex flex-col gap-3 border border-[#172C42]/12 bg-white p-4 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#172C42]/35" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name, institution or interest"
                  className={cn(kpdInput, "pl-9")}
                  aria-label="Search speakers"
                />
              </div>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={cn(kpdInput, "sm:w-64")} aria-label="Filter by category">
                <option value="all">All categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((s) => (
                <SpeakerCard key={s._id} speaker={s} />
              ))}
            </div>
            {filtered.length === 0 && (
              <p className="mt-8 text-center text-[13px] text-[#172C42]/55">No confirmed contributors match this search.</p>
            )}
          </>
        ) : (
          <EmptyState
            title="No speaker profiles are published yet."
            body="The secretariat publishes a contributor's name, photograph and biography only after participation is confirmed and the individual approves publication. Check back, or subscribe for announcements."
          />
        )}
      </KpdSection>

      <KpdSection tone="white">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">Categories</p>
            <p className="mt-2 text-[13px] leading-relaxed text-[#172C42]/60">
              The programme draws on keynote speakers, panellists, moderators, researchers, discussants, institutional
              representatives and special guests.
            </p>
          </div>
          <div className="md:col-span-2 grid gap-2 sm:grid-cols-2">
            {SPEAKER_CATEGORIES.map((c) => (
              <div key={c} className="flex items-center gap-2 border-b border-[#172C42]/10 pb-2">
                <span className="size-1.5 bg-[#33CC7A]" aria-hidden />
                <span className="text-[12.5px] text-[#172C42]/70">{c}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3 border-t border-[#172C42]/10 pt-6">
          <Link to="/dialogues/contact" className={kpdButtonGhost}>
            Speaker enquiries
          </Link>
          <Link to="/dialogues/media" className={kpdButtonGhost}>
            Media centre
          </Link>
        </div>
      </KpdSection>
    </KpdShell>
  );
}
