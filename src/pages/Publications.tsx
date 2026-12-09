import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { Search, SlidersHorizontal } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Input } from "@/components/ui/input";
import {
  CLUSTERS,
  PROGRAMMES,
  PUBLICATION_TYPES,
  INSTITUTION,
} from "@/lib/institution";
import {
  EmptyList,
  PublicationCard,
  SelectInput,
  SectionHead,
  Callout,
} from "@/components/institutional/Kit";

const YEARS = Array.from({ length: 8 }, (_, i) => new Date().getFullYear() - i);

export default function Publications() {
  const [q, setQ] = useState("");
  const [type, setType] = useState("");
  const [clusterId, setClusterId] = useState("");
  const [programmeId, setProgrammeId] = useState("");
  const [year, setYear] = useState("");
  const [country, setCountry] = useState("");
  const [author, setAuthor] = useState("");

  const publications = useQuery(api.content.listPublications, {
    q: q.trim() || undefined,
    type: type || undefined,
    clusterId: clusterId || undefined,
    programmeId: programmeId || undefined,
    country: country || undefined,
    year: year ? Number(year) : undefined,
    author: author.trim() || undefined,
  });

  const featured = useQuery(api.content.listPublications, { featuredOnly: true, limit: 3 });
  const rows = publications ?? [];
  const clusterProgrammes = useMemo(
    () => (clusterId ? PROGRAMMES.filter((p) => p.clusterId === clusterId) : PROGRAMMES),
    [clusterId],
  );

  const activeFilters = [q, type, clusterId, programmeId, year, country, author].filter(
    Boolean,
  ).length;

  return (
    <PageShell>
      <PageIntro
        eyebrow="Publications"
        title="The Lab's research library."
        lede={`Research reports, policy briefs, working papers, governance assessments and data reports. Every record is approved before it appears here, and every entry carries its authors, programme and date. ${INSTITUTION.slogan}`}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {featured && featured.length > 0 && (
          <div className="mb-12">
            <SectionHead
              eyebrow="Featured"
              title="Selected work"
              lede="Records the Lab has chosen to lead with — approved, dated and citable."
            />
            <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {featured.map((p) => (
                <PublicationCard key={p._id} publication={p} />
              ))}
            </div>
          </div>
        )}

        <div className="thin-frame rounded-xl bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold tracking-tight">
              <SlidersHorizontal className="size-4 text-violet" />
              Search and filter
            </p>
            {activeFilters > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setType("");
                  setClusterId("");
                  setProgrammeId("");
                  setYear("");
                  setCountry("");
                  setAuthor("");
                }}
                className="text-xs font-semibold text-violet hover:text-violet-soft"
              >
                Clear {activeFilters} filter{activeFilters === 1 ? "" : "s"}
              </button>
            )}
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <div className="relative lg:col-span-2">
              <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search title, abstract, keyword or author"
                className="pl-8"
                aria-label="Search publications"
              />
            </div>
            <SelectInput
              value={type}
              onChange={setType}
              options={PUBLICATION_TYPES}
              placeholder="All publication types"
            />
            <SelectInput
              value={clusterId}
              onChange={(value) => {
                setClusterId(value);
                setProgrammeId("");
              }}
              options={CLUSTERS.map((c) => ({ value: c.id, label: c.title }))}
              placeholder="All research clusters"
            />
            <SelectInput
              value={programmeId}
              onChange={setProgrammeId}
              options={clusterProgrammes.map((p) => ({ value: p.slug, label: p.title }))}
              placeholder="All research programmes"
            />
            <SelectInput
              value={year}
              onChange={setYear}
              options={YEARS.map(String)}
              placeholder="All years"
            />
            <Input
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Country (e.g. Kenya)"
              aria-label="Filter by country"
            />
            <Input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Author name"
              aria-label="Filter by author"
            />
          </div>
        </div>

        <div className="mt-8 flex items-baseline justify-between">
          <h2 className="font-serif-display text-2xl tracking-tight">
            {activeFilters ? "Search results" : "All publications"}
          </h2>
          <p className="num text-xs text-muted-foreground">
            {rows.length} record{rows.length === 1 ? "" : "s"}
          </p>
        </div>

        {publications === undefined ? (
          <p className="mt-6 text-sm text-muted-foreground">Loading records…</p>
        ) : rows.length === 0 ? (
          <div className="mt-6">
            <EmptyList
              title={
                activeFilters
                  ? "No publication matches these filters."
                  : "The library opens with the first approved publications."
              }
              body={
                activeFilters
                  ? "Try a broader search, or remove one filter. Only approved publications are indexed."
                  : "Records are added through the publication management system and appear here only after editorial approval. Drafts stay private. Check back, or subscribe for announcements."
              }
            />
            <div className="mt-6">
              <Callout title="How records are added">
                Authorised staff create a record, attach the document, submit it for internal
                review, and publish only after approval. The public site never shows drafts,
                restricted documents or unverified metadata.
              </Callout>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {rows.map((p) => (
              <PublicationCard key={p._id} publication={p} />
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
