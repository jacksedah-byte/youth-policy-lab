import { useMemo, useState } from "react";
import { Link } from "react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Info } from "lucide-react";
import { PageShell, PageIntro } from "@/components/SiteChrome";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RECORD_BY_ID } from "@/lib/mapData";
import { INDICATORS } from "@/lib/enriched";

const BAR_COLORS = ["#173C35", "#527A69", "#625C83", "#847AA9", "#D9C9A7"];

function IndicatorChart({ indicatorKey }: { indicatorKey: string }) {
  const ind = INDICATORS.find((i) => i.key === indicatorKey)!;
  const data = ind.series
    .map((s) => ({
      id: s.countryId,
      name: RECORD_BY_ID.get(s.countryId)?.name ?? s.countryId.toUpperCase(),
      value: s.value,
      african: RECORD_BY_ID.get(s.countryId)?.region === "Africa",
    }))
    .sort((a, b) => b.value - a.value);

  return (
    <div className="thin-frame rounded-xl bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold tracking-tight">{ind.label}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{ind.description}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${
            ind.kind === "estimated"
              ? "bg-violet/10 text-violet ring-violet/25"
              : "bg-forest/10 text-forest ring-forest/20"
          }`}
        >
          {ind.kind}
        </span>
      </div>

      <div className="mt-6 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, bottom: 40, left: 0 }}>
            <CartesianGrid strokeDasharray="2 4" stroke="#E7E7E2" vertical={false} />
            <XAxis
              dataKey="id"
              tick={{ fontSize: 10, fill: "#66655f", fontFamily: "JetBrains Mono" }}
              tickLine={false}
              axisLine={{ stroke: "#E0DED6" }}
              angle={-45}
              textAnchor="end"
              interval={0}
            />
            <YAxis
              tick={{ fontSize: 10, fill: "#66655f", fontFamily: "JetBrains Mono" }}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip
              cursor={{ fill: "rgba(82,122,105,0.08)" }}
              contentStyle={{
                background: "#FCFBF8",
                border: "1px solid #E0DED6",
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(value: number) => [`${value}${ind.unit === "%" ? "%" : ""}`, ind.label]}
            />
            <Bar dataKey="value" radius={[3, 3, 0, 0]}>
              {data.map((entry, i) => (
                <Cell key={entry.id} fill={entry.african ? BAR_COLORS[i % 2 === 0 ? 0 : 1] : BAR_COLORS[2]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border/70 pt-3 text-[10px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2 rounded-[2px] bg-forest" />
          African records
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2 rounded-[2px] bg-violet" />
          Comparison regions
        </span>
        <span className="ml-auto flex items-start gap-1 max-w-md">
          <Info className="mt-0.5 size-3 shrink-0 text-sand" />
          {ind.caveat}
        </span>
      </div>
      <p className="num mt-2 text-[9px] tracking-wide text-muted-foreground/60 uppercase">
        Provenance: {ind.provenance}
      </p>
    </div>
  );
}

export default function Indicators() {
  const [active, setActive] = useState(INDICATORS[0].key);

  // Sortable table for the active indicator
  const tableRows = useMemo(() => {
    const ind = INDICATORS.find((i) => i.key === active)!;
    return [...ind.series]
      .sort((a, b) => b.value - a.value)
      .map((s, _, arr) => ({
        ...s,
        name: RECORD_BY_ID.get(s.countryId)?.name ?? s.countryId.toUpperCase(),
        rank: arr.findIndex((x) => x.countryId === s.countryId) + 1,
        max: arr[0].value,
      }));
  }, [active]);

  return (
    <PageShell>
      <PageIntro
        eyebrow="Indicators"
        title="Numbers with their provenance attached."
        lede="Every indicator carries three things most dashboards omit: where the number came from, what kind of number it is — estimated or reported — and why it should not be over-read. Indicators here are context for the records, never scores of them."
        accent="violet"
      />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Tabs value={active} onValueChange={setActive}>
          <TabsList className="bg-muted">
            {INDICATORS.map((i) => (
              <TabsTrigger key={i.key} value={i.key}>
                {i.label.split("(")[0].trim()}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="mt-6 grid gap-6">
          <IndicatorChart indicatorKey={active} />

          {/* Table */}
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="hidden grid-cols-[3rem_1fr_1fr_10rem] gap-4 border-b border-border bg-muted/60 px-5 py-3 text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase md:grid">
              <span>#</span>
              <span>Country</span>
              <span>Value</span>
              <span className="text-right">Share of max</span>
            </div>
            <div className="divide-y divide-border/60">
              {tableRows.map((r) => (
                <Link
                  key={r.countryId}
                  to={`/observatory/country/${r.countryId}`}
                  className="group grid gap-1 px-5 py-3 transition-colors hover:bg-muted/40 md:grid-cols-[3rem_1fr_1fr_10rem] md:items-center md:gap-4"
                >
                  <span className="num text-xs text-muted-foreground">{r.rank}</span>
                  <span className="flex items-center gap-2.5 text-sm font-medium tracking-tight group-hover:text-forest">
                    <span className="grid size-6 place-items-center rounded-[3px] bg-forest/8 text-[10px] font-bold text-forest uppercase">
                      {r.countryId}
                    </span>
                    {r.name}
                  </span>
                  <span className="num text-sm text-foreground">
                    {r.value}
                  </span>
                  <span className="hidden items-center gap-2 md:flex md:justify-end">
                    <span className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full bg-sage"
                        style={{ width: `${(r.value / r.max) * 100}%` }}
                      />
                    </span>
                    <span className="num w-10 text-right text-[10px] text-muted-foreground">
                      {Math.round((r.value / r.max) * 100)}%
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Method note */}
          <div className="thin-frame rounded-xl bg-card p-5">
            <p className="eyebrow text-sand">Why no composite index</p>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Combining these indicators into a single number would require weighting
              judgements the Lab is not willing to hide inside a formula. A youth
              share of 33% is a demographic fact; a "youth participation score" of
              78/100 would be an opinion wearing a costume. Read the indicators
              side by side, or read{" "}
              <Link
                to="/methodology"
                className="font-medium text-forest underline underline-offset-2"
              >
                the method
              </Link>{" "}
              behind why we stop here.
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
