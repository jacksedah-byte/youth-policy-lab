import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowUpRight, Download, FileText, Search } from "lucide-react";
import { KpdIntro, KpdSection, KpdShell, SectionHead, kpdButtonGhost, kpdButtonPrimary, kpdInput } from "@/components/dialogues/KpdShell";
import { EmptyState, Pill, useThemeContent } from "@/components/dialogues/KpdBits";
import { RESOURCE_CATEGORIES } from "@/lib/dialogues/content";
import { cn } from "@/lib/utils";

const FLAGSHIP = [
  "Kenya Policy Dialogues 2027 Programme",
  "Inaugural Dialogue Background Paper",
  "Dialogue Outcomes and Policy Priorities Report",
  "Policy Priorities and Recommendations Brief",
  "Session Discussion Summaries",
  "Speaker Contributions and Keynote Addresses",
  "Event Photography and Video Archive",
  "Institutional Partnership and Engagement Report",
  "Follow-up Research Agenda",
];

export default function DialoguesResources() {
  const resources = useQuery(api.dialogues.resources, {}) ?? [];
  const themes = useThemeContent();
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  const categories = useMemo(() => {
    const set = new Set<string>(resources.map((r: { category: string }) => r.category));
    return Array.from(set);
  }, [resources]);

  const filtered = resources
    .filter((r) => (category === "all" ? true : r.category === category))
    .filter((r) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      return [r.title, r.description, r.authorOrg].some((v) => v.toLowerCase().includes(q));
    });

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="Resources and knowledge centre"
        title="The dialogue should outlast the room."
        lede="Programme documents, background papers, session summaries, recordings and post-event reports. Each item carries a category, authoring institution, date and citation."
        meta={
          <div className="flex flex-wrap gap-2">
            <Pill tone="green">{resources.length} published resources</Pill>
            <Pill tone="sand">Downloads require no account</Pill>
          </div>
        }
      />

      <KpdSection tone="paper">
        <SectionHead
          eyebrow="Flagship outputs"
          title="What the inaugural edition intends to publish."
          lede="These outputs are planned, not yet produced. Each becomes a resource record when it is completed, reviewed and published."
        />
        <div className="mt-7 grid gap-px border border-[#172C42]/12 bg-[#172C42]/12 sm:grid-cols-2 lg:grid-cols-3">
          {FLAGSHIP.map((f, i) => {
            const published = resources.some((r) => r.title.toLowerCase().includes(f.toLowerCase().slice(0, 18)));
            return (
              <div key={f} className="flex items-start gap-2.5 bg-white p-4">
                <span className="kpd-display mt-0.5 text-[10px] font-semibold text-[#1A8F52]">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <p className="kpd-display text-[12.5px] leading-snug font-semibold text-[#172C42]">{f}</p>
                  <p className="mt-0.5 text-[10.5px] tracking-wide text-[#172C42]/40 uppercase">
                    {published ? "Published" : "Planned output"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </KpdSection>

      <KpdSection tone="white">
        <SectionHead eyebrow="Library" title="Published resources." />
        <div className="mt-6 flex flex-col gap-3 border border-[#172C42]/12 bg-[#FAF6F0] p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#172C42]/35" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search resources"
              className={cn(kpdInput, "pl-9")}
              aria-label="Search resources"
            />
          </div>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={cn(kpdInput, "sm:w-64")} aria-label="Filter by category">
            <option value="all">All categories</option>
            {(categories.length ? categories : RESOURCE_CATEGORIES).map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {filtered.length > 0 ? (
          <div className="mt-5 divide-y divide-[#172C42]/10 border-y border-[#172C42]/10">
            {filtered.map((r) => {
              const theme = themes.find((t) => t.slug === r.themeSlug);
              const href = r.fileUrl || r.externalUrl;
              return (
                <article key={r._id} className="grid gap-3 py-5 md:grid-cols-[1fr_220px]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Pill tone="green">{r.category}</Pill>
                      {theme && <Pill>Track {theme.track}</Pill>}
                      {r.dateLabel && <span className="text-[11px] text-[#172C42]/45">{r.dateLabel}</span>}
                    </div>
                    <h3 className="kpd-display mt-2 text-[15px] leading-snug font-semibold text-[#172C42]">{r.title}</h3>
                    <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[#172C42]/60">{r.description}</p>
                    <p className="mt-2 text-[11.5px] text-[#172C42]/45">
                      {r.authorOrg}
                      {r.citation ? ` · ${r.citation}` : ""}
                    </p>
                  </div>
                  <div className="flex items-start md:justify-end">
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="kpd-display inline-flex items-center gap-1.5 border border-[#172C42]/20 px-3.5 py-2 text-[11px] font-semibold text-[#172C42] transition-colors hover:border-[#1A8F52] hover:text-[#1A8F52]"
                      >
                        {r.fileUrl ? <Download className="size-3.5" /> : <ArrowUpRight className="size-3.5" />}
                        {r.fileUrl ? "Download" : "Open"}
                      </a>
                    ) : (
                      <span className="kpd-display inline-flex items-center gap-1.5 border border-dashed border-[#172C42]/20 px-3.5 py-2 text-[11px] font-semibold text-[#172C42]/40">
                        <FileText className="size-3.5" /> Forthcoming
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="mt-6">
            <EmptyState
              title="No resource is published yet."
              body="The library fills as the programme is published and as the convening produces papers, summaries and reports. Nothing is listed before it exists."
            />
          </div>
        )}
      </KpdSection>

      <KpdSection tone="navy">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="kpd-eyebrow text-[#33CC7A]">Post-event flagship output</p>
            <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold text-[#FAF6F0] sm:text-[1.9rem]">
              Kenya Policy Dialogues 2027: Dialogue Outcomes and Policy Priorities Report
            </h2>
            <p className="mt-3 text-[13.5px] leading-relaxed text-[#FAF6F0]/65">
              This report will document the main policy questions, key arguments, areas of agreement and disagreement,
              research findings, recommendations and the follow-up research agenda. It will not present participant
              views as government commitments.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Policy questions", "Arguments", "Agreement and disagreement", "Findings", "Recommendations", "Emerging priorities", "Follow-up"].map((x) => (
                <span key={x} className="border border-white/20 px-2 py-1 text-[10.5px] tracking-wide text-[#FAF6F0]/65 uppercase">
                  {x}
                </span>
              ))}
            </div>
          </div>
          <div className="border border-white/15 bg-white/[0.04] p-6">
            <p className="text-[12px] leading-relaxed text-[#FAF6F0]/60">
              This output has a dedicated record in the resource system. It will be published here after the convening,
              with a citation and a permanent link.
            </p>
            <Link to="/dialogues/news" className="kpd-display mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#33CC7A] uppercase">
              Follow publication updates <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>
      </KpdSection>

      <section className="bg-[#FAF6F0]">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="kpd-display max-w-xl text-lg leading-snug font-semibold text-[#172C42]">
            Looking for a specific paper, or permission to reuse material?
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/dialogues/contact" className={kpdButtonGhost}>
              Contact the secretariat
            </Link>
            <Link to="/dialogues/media" className={kpdButtonPrimary}>
              Media centre
            </Link>
          </div>
        </div>
      </section>
    </KpdShell>
  );
}
