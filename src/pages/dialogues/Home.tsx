import { Link } from "react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  FileText,
  Globe2,
  Landmark,
  MapPin,
  Mic,
  Users2,
} from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { KpdShell, KpdSection, SectionHead, kpdButtonGhost, kpdButtonGreen, kpdButtonPrimary, kpdInput, kpdLabel } from "@/components/dialogues/KpdShell";
import {
  NewsletterPanel,
  Pill,
  SessionDialog,
  SpeakerCard,
  TrackCard,
  useEditionView,
  useProgrammeView,
  useSpeakers,
  useThemeContent,
} from "@/components/dialogues/KpdBits";
import { EVENT, OUTCOMES, PARTICIPANT_GROUPS, VENUE_STATUS } from "@/lib/dialogues/content";
import { EASE, fadeUp } from "@/lib/motion";

const POLICY_QUESTIONS = [
  "Institutional effectiveness",
  "Economic transformation",
  "Public trust",
  "Democracy and constitutional governance",
  "Public finance and development",
  "Foreign policy and regional integration",
  "Technology and artificial intelligence",
  "Climate resilience",
  "Social development",
  "Youth and intergenerational inclusion",
];

export default function DialoguesHome() {
  const { dateLabel, venueLabel, registrationLabel } = useEditionView();
  const themes = useThemeContent();
  const programme = useProgrammeView();
  const speakers = useSpeakers();
  const partners = useQuery(api.dialogues.partners, {}) ?? [];
  const articles = useQuery(api.dialogues.articles, {}) ?? [];
  const counts = useQuery(api.dialogues.publicCounts, {});

  const confirmed = (speakers ?? []).slice(0, 4);
  const hasSpeakers = (speakers ?? []).length > 0;

  return (
    <KpdShell>
      {/* ============================== HERO ============================== */}
      <section className="relative overflow-hidden bg-[#FAF6F0]">
        <div className="kpd-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden />
        <div className="relative mx-auto grid max-w-[1240px] gap-10 px-4 pt-12 pb-14 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14 lg:px-8 lg:pt-16 lg:pb-20">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="navy">Edition {EVENT.edition}</Pill>
              <Pill tone="green">{registrationLabel}</Pill>
              <Pill>Convened by {EVENT.organiserShort}</Pill>
            </div>
            <h1 className="kpd-display mt-6 text-[2.35rem] leading-[0.98] font-semibold tracking-[-0.03em] text-[#172C42] sm:text-[3.1rem] lg:text-[3.5rem]">
              KENYA
              <br />
              POLICY
              <br />
              <span className="relative inline-block">
                DIALOGUES
                <motion.span
                  aria-hidden
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
                  className="absolute -bottom-1.5 left-0 h-[3px] w-full origin-left bg-[#33CC7A]"
                />
              </span>
            </h1>
            <p className="kpd-display mt-7 max-w-xl text-[15px] leading-snug font-medium tracking-[0.01em] text-[#172C42] sm:text-[17px]">
              {EVENT.theme}
            </p>
            <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-[#172C42]/65">{EVENT.summary}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/dialogues/register" className={kpdButtonGreen}>
                Register interest
                <ArrowRight className="size-4" />
              </Link>
              <Link to="/dialogues/programme" className={kpdButtonGhost}>
                Explore the programme
              </Link>
            </div>

            <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-[#172C42]/12 pt-6 sm:grid-cols-4">
              <div>
                <dt className="kpd-eyebrow flex items-center gap-1.5 text-[#172C42]/45">
                  <CalendarDays className="size-3" /> Date
                </dt>
                <dd className="mt-1.5 text-[12.5px] leading-snug font-semibold text-[#172C42]">{dateLabel}</dd>
              </div>
              <div>
                <dt className="kpd-eyebrow flex items-center gap-1.5 text-[#172C42]/45">
                  <MapPin className="size-3" /> Venue
                </dt>
                <dd className="mt-1.5 text-[12.5px] leading-snug font-semibold text-[#172C42]">{venueLabel}</dd>
              </div>
              <div>
                <dt className="kpd-eyebrow flex items-center gap-1.5 text-[#172C42]/45">
                  <Globe2 className="size-3" /> Location
                </dt>
                <dd className="mt-1.5 text-[12.5px] leading-snug font-semibold text-[#172C42]">
                  {EVENT.city}, {EVENT.country}
                </dd>
              </div>
              <div>
                <dt className="kpd-eyebrow flex items-center gap-1.5 text-[#172C42]/45">
                  <Landmark className="size-3" /> Organiser
                </dt>
                <dd className="mt-1.5 text-[12.5px] leading-snug font-semibold text-[#172C42]">{EVENT.organiser}</dd>
              </div>
            </dl>
            <p className="mt-4 text-[11.5px] text-[#172C42]/45">{VENUE_STATUS.note}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
            className="relative"
          >
            <div className="relative overflow-hidden border border-[#172C42]/15 bg-[#172C42]">
              <img
                src="/dialogues/hero-nairobi.jpg"
                alt="Nairobi institutional and urban landscape"
                className="aspect-[4/3] w-full object-cover opacity-95 lg:aspect-[5/5.4]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#172C42] via-[#172C42]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="kpd-eyebrow text-[#33CC7A]">{EVENT.editionLabel}</p>
                <p className="kpd-display mt-1.5 text-[16px] leading-snug font-semibold text-[#FAF6F0]">
                  {EVENT.positioning}
                </p>
                <p className="mt-2 max-w-sm text-[11.5px] leading-relaxed text-[#FAF6F0]/60">{EVENT.tagline}</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border border-[#172C42]/12 bg-white px-4 py-3">
              <span className="kpd-eyebrow text-[#172C42]/45">Convened by</span>
              <span className="kpd-display text-[12px] font-semibold text-[#172C42]">{EVENT.organiser}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============================ INTRO ============================ */}
      <KpdSection tone="white">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <motion.div {...fadeUp}>
            <p className="kpd-eyebrow text-[#1A8F52]">The platform</p>
            <h2 className="kpd-display mt-3 text-2xl leading-[1.15] font-semibold tracking-tight text-[#172C42] sm:text-[2rem]">
              A space for the conversations Kenya's decisions deserve.
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#172C42]/12 pt-6">
              <div>
                <p className="kpd-display text-3xl font-semibold text-[#172C42]">06</p>
                <p className="mt-1 text-[11.5px] leading-snug text-[#172C42]/55">interconnected thematic tracks</p>
              </div>
              <div>
                <p className="kpd-display text-3xl font-semibold text-[#172C42]">
                  {(counts?.speakers ?? 0) > 0 ? String(counts?.speakers) : "—"}
                </p>
                <p className="mt-1 text-[11.5px] leading-snug text-[#172C42]/55">
                  {(counts?.speakers ?? 0) > 0 ? "confirmed contributors published" : "contributors announced when confirmed"}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div {...fadeUp} className="space-y-4 text-[14.5px] leading-relaxed text-[#172C42]/75">
            <p>
              Kenya Policy Dialogues exists because the quality of public decisions depends on the quality of public
              argument. Too often, policy conversations are split between technical rooms, political platforms and
              social media — each with its own vocabulary, and little shared evidence.
            </p>
            <p>
              This platform brings those conversations into one room. It is convened by the{" "}
              <strong className="font-semibold text-[#172C42]">Kenya Policy &amp; Governance Lab</strong> as an
              independent, intellectually serious space where research, institutional experience and public interest
              meet.
            </p>
            <p>
              The dialogue is not a rally, a commercial conference or a ceremony. It is a working convening: six tracks,
              documented questions, and outputs that stay available after the room empties.
            </p>
            <Link
              to="/dialogues/about"
              className="group inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1A8F52]"
            >
              Why this dialogue, and how it works
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </div>
      </KpdSection>

      {/* ======================= WHY IT MATTERS ======================= */}
      <KpdSection tone="sand">
        <SectionHead
          eyebrow="Why this dialogue matters"
          title="The questions are connected. The answers have to be too."
          lede="No single ministry, discipline or institution holds the full picture. Each theme below opens onto the others — fiscal choices shape institutional trust; technology changes how citizens participate; climate risk becomes a budget question."
        />
        <div className="mt-9 grid gap-px border border-[#172C42]/12 bg-[#172C42]/12 sm:grid-cols-2 lg:grid-cols-5">
          {POLICY_QUESTIONS.map((q, i) => (
            <motion.div
              key={q}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.03, ease: EASE }}
              className="bg-[#FAF6F0] p-4 transition-colors hover:bg-white"
            >
              <span className="kpd-display text-[10px] font-semibold tracking-[0.16em] text-[#1A8F52]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="kpd-display mt-2 text-[12.5px] leading-snug font-semibold text-[#172C42]">{q}</p>
            </motion.div>
          ))}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-[13px] leading-relaxed text-[#172C42]/60">
            The inaugural edition works through these questions in six structured tracks, each with a guiding question
            and a documented record.
          </p>
          <Link to="/dialogues/themes" className={kpdButtonPrimary}>
            Explore the tracks
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </KpdSection>

      {/* =========================== THEMES =========================== */}
      <KpdSection tone="paper">
        <SectionHead
          eyebrow="Thematic areas"
          title="Six tracks, one national conversation."
          lede="Each track pairs a guiding question with the policy areas, institutions and evidence it touches."
          right={
            <Link to="/dialogues/themes" className="group inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1A8F52]">
              All themes <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          }
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((theme, i) => (
            <TrackCard key={theme.slug} theme={theme} index={i} />
          ))}
        </div>
      </KpdSection>

      {/* ========================= PROGRAMME ========================= */}
      <KpdSection tone="white">
        <SectionHead
          eyebrow="Programme"
          title="A working convening, not a ceremonial sequence."
          lede="Keynote conversations, moderated panels, expert roundtables and audience engagement — organised around the six tracks."
          right={
            <Link to="/dialogues/programme" className="group inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1A8F52]">
              Full programme <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          }
        />
        <div className="mt-8 divide-y divide-[#172C42]/10 border-y border-[#172C42]/10">
          {(programme.live ? programme.sessions.slice(0, 5) : []).map((s) => (
            <SessionDialog key={s._id} session={s}>
              <button type="button" className="group grid w-full gap-2 py-5 text-left sm:grid-cols-[130px_1fr_auto] sm:items-center sm:gap-6">
                <div className="flex items-center gap-2">
                  <span className="kpd-display text-[11px] font-semibold tracking-[0.1em] text-[#1A8F52] uppercase">
                    {s.dayLabel ?? "Day TBC"}
                  </span>
                  <span className="text-[11px] text-[#172C42]/45">{s.startTime ?? ""}</span>
                </div>
                <div>
                  <p className="kpd-display text-[14.5px] leading-snug font-semibold text-[#172C42] group-hover:text-[#1A8F52]">
                    {s.title}
                  </p>
                  <p className="mt-1 line-clamp-1 text-[12.5px] text-[#172C42]/55">{s.description}</p>
                </div>
                <span className="kpd-display hidden items-center gap-1 text-[10.5px] font-semibold tracking-[0.1em] text-[#172C42]/40 uppercase sm:inline-flex">
                  View session <ArrowRight className="size-3" />
                </span>
              </button>
            </SessionDialog>
          ))}
          {!programme.live &&
            programme.architecture.slice(0, 5).map((s, i) => (
              <div key={s.slug} className="grid gap-2 py-5 sm:grid-cols-[130px_1fr_auto] sm:items-center sm:gap-6">
                <span className="kpd-display text-[11px] font-semibold tracking-[0.1em] text-[#172C42]/45 uppercase">
                  {String(i + 1).padStart(2, "0")} · {s.kind}
                </span>
                <div>
                  <p className="kpd-display text-[14.5px] leading-snug font-semibold text-[#172C42]">{s.title}</p>
                  <p className="mt-1 line-clamp-1 text-[12.5px] text-[#172C42]/55">{s.description}</p>
                </div>
                <span className="kpd-display text-[10.5px] font-semibold tracking-[0.1em] text-[#172C42]/40 uppercase">
                  Provisional
                </span>
              </div>
            ))}
        </div>
        {!programme.live && (
          <p className="mt-4 border-l-2 border-[#b07d1f] pl-3 text-[12px] leading-relaxed text-[#172C42]/60">
            {programme.note} No times, rooms or contributors are confirmed for these sessions.
          </p>
        )}
      </KpdSection>

      {/* =========================== SPEAKERS =========================== */}
      <KpdSection tone="sand">
        <SectionHead
          eyebrow="Contributors"
          title={hasSpeakers ? "Confirmed contributors" : "Contributors will be published only when confirmed"}
          lede={
            hasSpeakers
              ? "Confirmed speakers, moderators and discussants participating in the inaugural edition."
              : "The secretariat does not announce participation before approval. This page will list confirmed contributors as they are published."
          }
          right={
            <Link to="/dialogues/speakers" className="group inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1A8F52]">
              Speaker directory <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          }
        />
        {hasSpeakers ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {confirmed.map((s) => (
              <SpeakerCard key={s._id} speaker={s} />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Mic, title: "Keynote and plenary voices", body: "Senior policymakers, scholars and practitioners invited to open the tracks." },
              { icon: Users2, title: "Moderators and discussants", body: "Experienced convenors who keep disagreement productive and on the evidence." },
              { icon: FileText, title: "Research contributors", body: "Authors of background papers and session evidence notes." },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="border border-[#172C42]/12 bg-[#FAF6F0] p-6">
                <Icon className="size-5 text-[#1A8F52]" />
                <p className="kpd-display mt-3 text-[14px] font-semibold text-[#172C42]">{title}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-[#172C42]/60">{body}</p>
              </div>
            ))}
          </div>
        )}
      </KpdSection>

      {/* ========================= WHO SHOULD ATTEND ========================= */}
      <KpdSection tone="paper">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionHead
              eyebrow="Who should attend"
              title="Deliberately cross-sectoral."
              lede="The dialogue is built for people who make, study, fund, report or live with public decisions."
            />
            <Link to="/dialogues/participants" className={`${kpdButtonPrimary} mt-6`}>
              Participant experience
              <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            {PARTICIPANT_GROUPS.map((g) => (
              <div key={g.title} className="flex gap-2.5 border-b border-[#172C42]/10 pb-3">
                <span className="mt-1.5 size-1.5 shrink-0 bg-[#33CC7A]" aria-hidden />
                <div>
                  <p className="kpd-display text-[12.5px] font-semibold text-[#172C42]">{g.title}</p>
                  <p className="mt-0.5 text-[12px] leading-snug text-[#172C42]/55">{g.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </KpdSection>

      {/* =========================== OUTCOMES =========================== */}
      <KpdSection tone="navy" className="relative overflow-hidden">
        <div className="kpd-grid-light pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="relative">
          <SectionHead
            light
            eyebrow="Expected outcomes"
            title="Intended outputs — not guaranteed decisions."
            lede="The dialogue aims to produce a documented record. These are intended outputs of the convening; they are not government commitments and do not bind any institution."
          />
          <div className="mt-9 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {OUTCOMES.map((o, i) => (
              <div key={o.title} className="bg-[#172C42] p-5">
                <span className="kpd-display text-[10px] font-semibold tracking-[0.16em] text-[#33CC7A]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="kpd-display mt-2 text-[13px] leading-snug font-semibold text-[#FAF6F0]">{o.title}</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-[#FAF6F0]/55">{o.body}</p>
              </div>
            ))}
          </div>
        </div>
      </KpdSection>

      {/* ========================== ORGANISER ========================== */}
      <KpdSection tone="white">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">The organising institution</p>
            <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold tracking-tight text-[#172C42] sm:text-[2rem]">
              Kenya Policy &amp; Governance Lab
            </h2>
            <div className="mt-5 space-y-3 text-[14px] leading-relaxed text-[#172C42]/72">
              <p>
                KPGL is a policy research and convening institution. Its work examines how institutions perform, how
                evidence reaches decisions and how governance arrangements shape development outcomes.
              </p>
              <p>
                The Lab convenes Kenya Policy Dialogues as part of that mandate: a recurring platform rather than a
                one-off event, with each edition producing a documented body of knowledge.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/about" className={kpdButtonGhost}>
                <Building2 className="size-4" /> Institutional website
              </Link>
              <Link to="/dialogues/about" className={kpdButtonPrimary}>
                About the dialogue
              </Link>
            </div>
          </div>
          <div className="border border-[#172C42]/12 bg-[#FAF6F0] p-6">
            <p className="kpd-eyebrow text-[#172C42]/45">Institutional relationship</p>
            <p className="mt-3 text-[13px] leading-relaxed text-[#172C42]/70">
              Kenya Policy Dialogues has its own identity as a convening platform. It is organised and convened by
              KPGL, which sets the editorial standard, safeguards independence and publishes the record.
            </p>
            <div className="mt-5 border-t border-[#172C42]/10 pt-4">
              <p className="kpd-display text-[11px] font-semibold tracking-[0.12em] text-[#172C42]/45 uppercase">
                Standards
              </p>
              <ul className="mt-2 space-y-1.5 text-[12.5px] text-[#172C42]/65">
                <li>Editorial control stays with the convenor.</li>
                <li>Partners do not influence findings.</li>
                <li>No participant list is published without consent.</li>
              </ul>
            </div>
          </div>
        </div>
      </KpdSection>

      {/* ========================== PARTNERS ========================== */}
      <KpdSection tone="sand">
        <SectionHead
          eyebrow="Partnerships and supporters"
          title="Institutional support, disclosed and approved."
          lede="Partners are listed only after an agreement is recorded and the organisation approves publication."
          right={
            <Link to="/dialogues/partnerships" className={kpdButtonGhost}>
              Partnership framework <ArrowUpRight className="size-4" />
            </Link>
          }
        />
        {partners.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {partners.map((p) => (
              <div key={p._id} className="flex h-24 items-center justify-center border border-[#172C42]/12 bg-white p-4">
                {p.logoUrl ? (
                  <img src={p.logoUrl} alt={p.name} className="max-h-12 max-w-full object-contain" />
                ) : (
                  <span className="kpd-display text-center text-[12px] font-semibold text-[#172C42]/70">{p.name}</span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-dashed border-[#172C42]/25 bg-[#FAF6F0] px-6 py-11 text-center">
            <Landmark className="mx-auto size-5 text-[#1A8F52]" />
            <p className="kpd-display mt-3 text-[15px] font-semibold text-[#172C42]">The partner register is not yet published.</p>
            <p className="mx-auto mt-2 max-w-lg text-[13px] leading-relaxed text-[#172C42]/60">
              No partner or sponsor is listed before approval. Institutions interested in supporting the dialogue can
              start a conversation with the secretariat.
            </p>
            <Link to="/dialogues/partnerships#enquiry" className={`${kpdButtonPrimary} mt-5`}>
              Start a partnership conversation
            </Link>
          </div>
        )}
      </KpdSection>

      {/* ============================ UPDATES ============================ */}
      <KpdSection tone="white">
        <SectionHead
          eyebrow="Latest updates"
          title="Announcements and analysis."
          lede="Programme releases, speaker announcements, policy perspectives and institutional updates."
          right={
            <Link to="/dialogues/news" className="group inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1A8F52]">
              News & insights <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          }
        />
        {articles.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.slice(0, 3).map((a) => (
              <Link
                key={a._id}
                to={`/dialogues/news/${a.slug}`}
                className="group flex flex-col border border-[#172C42]/12 bg-[#FAF6F0] p-5 transition-colors hover:border-[#1A8F52]/40"
              >
                <Pill>{a.category}</Pill>
                <p className="kpd-display mt-3 text-[15px] leading-snug font-semibold text-[#172C42] group-hover:text-[#1A8F52]">
                  {a.title}
                </p>
                {a.subtitle && <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-[#172C42]/60">{a.subtitle}</p>}
                <span className="kpd-display mt-auto pt-4 text-[10.5px] tracking-[0.1em] text-[#172C42]/40 uppercase">
                  {new Date(a.publishedAt ?? a.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-6 max-w-2xl text-[13.5px] leading-relaxed text-[#172C42]/60">
            No announcements have been published yet. Subscribe below and the secretariat will send confirmed event
            information as it is approved.
          </p>
        )}
      </KpdSection>

      {/* =========================== NEWSLETTER =========================== */}
      <section id="updates" className="bg-[#FAF6F0]">
        <div className="mx-auto grid max-w-[1240px] gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:px-8">
          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">Updates</p>
            <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold tracking-tight text-[#172C42] sm:text-[2rem]">
              Stay Part of the Conversation.
            </h2>
            <p className="mt-3 max-w-md text-[13.5px] leading-relaxed text-[#172C42]/65">
              Programme releases, confirmed contributors and published outputs. No more than the dialogue requires.
            </p>
            <p className="mt-4 max-w-md text-[11.5px] leading-relaxed text-[#172C42]/45">
              Your details are used for event updates only. See the{" "}
              <Link to="/dialogues/legal/privacy" className="underline underline-offset-2">
                privacy notice
              </Link>
              .
            </p>
          </div>
          <div className="border border-[#172C42]/12 bg-white p-6">
            <NewsletterPanel tone="light" />
          </div>
        </div>
      </section>

      {/* ============================ CLOSING CTA ============================ */}
      <section className="border-t border-[#172C42]/10 bg-[#172C42]">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-6 px-4 py-12 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div>
            <p className="kpd-eyebrow text-[#33CC7A]">Edition {EVENT.edition}</p>
            <p className="kpd-display mt-2 max-w-xl text-xl leading-snug font-semibold text-[#FAF6F0] sm:text-2xl">
              {EVENT.tagline}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/dialogues/register" className={kpdButtonGreen}>
              Register interest <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/dialogues/partnerships"
              className="kpd-display inline-flex items-center gap-2 border border-white/25 px-5 py-3 text-[12.5px] font-semibold text-[#FAF6F0] transition-colors hover:border-[#33CC7A] hover:text-[#33CC7A]"
            >
              Become a partner
            </Link>
          </div>
        </div>
      </section>
    </KpdShell>
  );
}
