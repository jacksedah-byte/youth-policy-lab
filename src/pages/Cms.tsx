import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import {
  Loader2,
  Lock,
  Palette,
  PenLine,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Type,
  Layers,
  FileText,
  Rocket,
} from "lucide-react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Wordmark } from "@/components/SiteChrome";
import { useAuth } from "@/hooks/use-auth";
import { isEmailAllowed } from "@/convex/auth/allowlist";
import {
  DEFAULTS,
  THEME_SWATCHES,
  useSiteContent,
} from "@/lib/cms";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Field registry — the studio's map of every editable string          */
/* ------------------------------------------------------------------ */

interface FieldDef {
  key: string;
  label: string;
  multiline?: boolean;
}

interface GroupDef {
  id: string;
  label: string;
  icon: typeof Type;
  fields: FieldDef[];
}

const GROUPS: GroupDef[] = [
  {
    id: "brand",
    label: "Brand",
    icon: Sparkles,
    fields: [
      { key: "brand.name", label: "Site name" },
      { key: "brand.tagline", label: "Tagline (wordmark subtitle)" },
      { key: "brand.footerBlurb", label: "Footer blurb", multiline: true },
      { key: "brand.footerNote", label: "Footer motto" },
    ],
  },
  {
    id: "hero",
    label: "Hero",
    icon: Rocket,
    fields: [
      { key: "hero.eyebrow", label: "Eyebrow" },
      { key: "hero.titleA", label: "Headline — line 1" },
      { key: "hero.titleB", label: "Headline — highlighted phrase" },
      { key: "hero.lede", label: "Sub-headline", multiline: true },
      { key: "hero.primaryCta", label: "Primary button" },
      { key: "hero.secondaryCta", label: "Secondary button" },
      { key: "hero.mapLabel", label: "Map card label" },
      { key: "hero.mapCaption", label: "Map caption", multiline: true },
    ],
  },
  {
    id: "observatory",
    label: "01 Observatory",
    icon: Layers,
    fields: [
      { key: "observatory.eyebrow", label: "Eyebrow" },
      { key: "observatory.title", label: "Section title", multiline: true },
      { key: "observatory.link", label: "Link label" },
      { key: "observatory.mapTitle", label: "Map panel title" },
      { key: "observatory.mapCaption", label: "Map panel caption" },
      { key: "observatory.f1Title", label: "Feature 1 title" },
      { key: "observatory.f1Body", label: "Feature 1 body", multiline: true },
      { key: "observatory.f2Title", label: "Feature 2 title" },
      { key: "observatory.f2Body", label: "Feature 2 body", multiline: true },
      { key: "observatory.f3Title", label: "Feature 3 title" },
      { key: "observatory.f3Body", label: "Feature 3 body", multiline: true },
    ],
  },
  {
    id: "tracker",
    label: "02 Tracker",
    icon: Layers,
    fields: [
      { key: "tracker.eyebrow", label: "Eyebrow" },
      { key: "tracker.title", label: "Section title", multiline: true },
      { key: "tracker.link", label: "Link label" },
    ],
  },
  {
    id: "participation",
    label: "03 Participation",
    icon: Layers,
    fields: [
      { key: "participation.eyebrow", label: "Eyebrow" },
      { key: "participation.title", label: "Section title", multiline: true },
      { key: "participation.lede", label: "Lede", multiline: true },
      { key: "participation.link", label: "Link label" },
      { key: "rung1.title", label: "Rung 1 title" },
      { key: "rung1.body", label: "Rung 1 body", multiline: true },
      { key: "rung2.title", label: "Rung 2 title" },
      { key: "rung2.body", label: "Rung 2 body", multiline: true },
      { key: "rung3.title", label: "Rung 3 title" },
      { key: "rung3.body", label: "Rung 3 body", multiline: true },
      { key: "rung4.title", label: "Rung 4 title" },
      { key: "rung4.body", label: "Rung 4 body", multiline: true },
    ],
  },
  {
    id: "comparisons",
    label: "04 Comparisons",
    icon: Layers,
    fields: [
      { key: "comparisons.eyebrow", label: "Eyebrow" },
      { key: "comparisons.title", label: "Section title", multiline: true },
      { key: "comparisons.lede", label: "Lede", multiline: true },
      { key: "comparisons.cta", label: "Button label" },
    ],
  },
  {
    id: "research",
    label: "05 Research",
    icon: Layers,
    fields: [
      { key: "research.eyebrow", label: "Eyebrow" },
      { key: "research.title", label: "Section title", multiline: true },
      { key: "research.link", label: "Link label" },
    ],
  },
  {
    id: "radarSection",
    label: "06 Radar section",
    icon: Layers,
    fields: [
      { key: "radarSection.eyebrow", label: "Eyebrow" },
      { key: "radarSection.title", label: "Section title", multiline: true },
      { key: "radarSection.lede", label: "Lede", multiline: true },
      { key: "radarSection.cta", label: "Button label" },
    ],
  },
  {
    id: "cta",
    label: "Closing CTA",
    icon: Layers,
    fields: [
      { key: "cta.eyebrow", label: "Eyebrow" },
      { key: "cta.title", label: "Title", multiline: true },
      { key: "cta.lede", label: "Lede", multiline: true },
      { key: "cta.primary", label: "Primary button" },
      { key: "cta.secondary", label: "Secondary button" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Editor group (form)                                                 */
/* ------------------------------------------------------------------ */

function GroupEditor({
  group,
  content,
  overrides,
  onChange,
  onReset,
  saving,
}: {
  group: GroupDef;
  content: Record<string, string>;
  overrides: Set<string>;
  onChange: (key: string, value: string) => void;
  onReset: (key: string) => void;
  saving: boolean;
}) {
  return (
    <div className="grid gap-4">
      {group.fields.map((f) => {
        const edited = overrides.has(f.key);
        return (
          <div key={f.key} className="grid gap-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={`f-${f.key}`}
                className="flex items-center gap-2 text-[13px] font-medium text-foreground"
              >
                {f.label}
                {edited && (
                  <span className="num rounded-full bg-violet/15 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide text-violet uppercase">
                    edited
                  </span>
                )}
              </label>
              {edited && (
                <button
                  type="button"
                  onClick={() => onReset(f.key)}
                  className="inline-flex items-center gap-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  <RotateCcw className="size-3" />
                  Reset
                </button>
              )}
            </div>
            {f.multiline ? (
              <Textarea
                id={`f-${f.key}`}
                rows={2}
                value={content[f.key] ?? ""}
                onChange={(e) => onChange(f.key, e.target.value)}
                className="resize-y bg-card"
              />
            ) : (
              <Input
                id={`f-${f.key}`}
                value={content[f.key] ?? ""}
                onChange={(e) => onChange(f.key, e.target.value)}
                className="bg-card"
              />
            )}
          </div>
        );
      })}
      <p className="num mt-1 text-[10px] tracking-wide text-muted-foreground uppercase">
        {saving ? "Saving…" : "Press save changes to publish"}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Entries manager (papers / rungs)                                    */
/* ------------------------------------------------------------------ */

interface EntryRow {
  _id: string;
  title: string;
  meta?: string;
  body?: string;
  href?: string;
  order: number;
}

function EntriesEditor({ collection }: { collection: "papers" | "rungs" }) {
  const snapshot = useQuery(api.cms.snapshot, {});
  const save = useMutation(api.cms.saveEntry);
  const remove = useMutation(api.cms.deleteEntry);
  const [draft, setDraft] = useState({ title: "", meta: "", href: "" });

  const rows: EntryRow[] = useMemo(
    () => (snapshot?.entries?.[collection] as EntryRow[] | undefined) ?? [],
    [snapshot, collection],
  );

  const label = collection === "papers" ? "Research papers" : "Participation rungs";
  const usesMeta = collection === "papers";

  const add = async () => {
    if (!draft.title.trim()) {
      toast.error("Give the entry a title first.");
      return;
    }
    try {
      await save({
        collection,
        title: draft.title.trim(),
        meta: usesMeta ? draft.meta.trim() || undefined : undefined,
        href: draft.href.trim() || undefined,
        order: rows.length,
      });
      setDraft({ title: "", meta: "", href: "" });
      toast.success("Entry added");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not add entry");
    }
  };

  const removeOne = async (id: Id<"cmsEntries">) => {
    try {
      await remove({ id });
      toast("Entry removed");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not remove entry");
    }
  };

  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted-foreground">
        {label} shown on the public site come from this list. If it is empty, the site
        falls back to its built-in copy.
      </p>

      {rows.length > 0 && (
        <ul className="divide-y rounded-lg border border-border bg-card">
          {rows.map((r, i) => (
            <li key={r._id} className="flex items-center gap-3 px-4 py-3">
              <span className="num text-[10px] text-muted-foreground">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{r.title}</p>
                {r.meta && <p className="num truncate text-[11px] text-muted-foreground">{r.meta}</p>}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => void removeOne(r._id as Id<"cmsEntries">)}
                aria-label={`Delete ${r.title}`}
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <div className="grid gap-2 rounded-lg border border-dashed border-border p-4">
        <Input
          placeholder="Title"
          value={draft.title}
          onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
          className="bg-card"
        />
        {usesMeta && (
          <Input
            placeholder="Meta line (pages · date)"
            value={draft.meta}
            onChange={(e) => setDraft((d) => ({ ...d, meta: e.target.value }))}
            className="bg-card"
          />
        )}
        <Input
          placeholder="Link href (optional)"
          value={draft.href}
          onChange={(e) => setDraft((d) => ({ ...d, href: e.target.value }))}
          className="bg-card"
        />
        <Button onClick={add} className="w-fit bg-violet text-paper hover:bg-violet-soft">
          <Plus className="size-4" />
          Add entry
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Theme editor                                                        */
/* ------------------------------------------------------------------ */

const ACCENT_PRESETS = THEME_SWATCHES.map((s) => s.hex);

function ThemeEditor({
  accent,
  mode,
  onAccent,
  onMode,
}: {
  accent: string;
  mode: "inherit" | "dark" | "light";
  onAccent: (hex: string) => void;
  onMode: (m: "inherit" | "dark" | "light") => void;
}) {
  return (
    <div className="grid gap-6">
      <div>
        <p className="eyebrow text-violet">Accent colour</p>
        <p className="mt-1 text-sm text-muted-foreground">
          The deep purple used for links, chips and highlights across the site.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {ACCENT_PRESETS.map((hex) => (
            <button
              key={hex}
              type="button"
              aria-label={`Accent ${hex}`}
              onClick={() => onAccent(hex)}
              className={cn(
                "size-8 rounded-full border-2 transition-transform hover:scale-110",
                accent === hex ? "border-foreground" : "border-transparent",
              )}
              style={{ backgroundColor: hex }}
            />
          ))}
          <label className="ml-1 inline-flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <input
              type="color"
              value={accent || "#5b21b6"}
              onChange={(e) => onAccent(e.target.value)}
              className="size-8 cursor-pointer rounded border border-border bg-transparent"
            />
            Custom
          </label>
          {!accent && <span className="text-xs text-muted-foreground">Default (royal purple)</span>}
        </div>
      </div>

      <div>
        <p className="eyebrow text-violet">Site mode</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Dark renders the whole site on obsidian black; light keeps the paper look.
        </p>
        <div className="mt-3 flex gap-2">
          {(["inherit", "dark", "light"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onMode(m)}
              className={cn(
                "rounded-md px-4 py-2 text-sm font-medium ring-1 ring-inset transition-colors capitalize",
                mode === m
                  ? "bg-violet text-paper ring-violet"
                  : "bg-card text-muted-foreground ring-border hover:text-foreground",
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

type Tab = "content" | "entries" | "design";

export default function Cms() {
  const { user, isLoading } = useAuth();
  const allowed = Boolean(user?.email && isEmailAllowed(user.email));
  const content = useSiteContent();
  const snapshot = useQuery(api.cms.snapshot, {});

  const saveContent = useMutation(api.cms.saveContent);
  const saveTheme = useMutation(api.cms.saveTheme);
  const resetKey = useMutation(api.cms.resetKey);

  const [tab, setTab] = useState<Tab>("content");
  const [activeGroup, setActiveGroup] = useState<string>("brand");
  const [draft, setDraft] = useState<Record<string, string> | null>(null);
  const [saving, setSaving] = useState(false);

  const merged = draft ?? content;
  const overrides = useMemo(() => new Set(Object.keys(snapshot?.content ?? {})), [snapshot]);

  // Debounced autosave of changed keys.
  const changed = useMemo(() => {
    if (!draft) return [] as { key: string; value: string }[];
    return Object.entries(draft)
      .filter(([k, v]) => content[k] !== v)
      .map(([key, value]) => ({ key, value }));
  }, [draft, content]);

  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);

  const flush = async () => {
    if (!draft || changed.length === 0) return;
    setSaving(true);
    try {
      await saveContent({ updates: changed });
      setLastSavedAt(Date.now());
      setDirty(false);
      setDraft((d) => {
        if (!d) return d;
        const next = { ...d };
        for (const c of changed) next[c.key] = c.value;
        return next;
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-charcoal">
        <Loader2 className="size-6 animate-spin text-violet-soft" />
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-charcoal px-6 text-center text-paper">
        <Lock className="size-6 text-violet-soft" />
        <p className="font-serif-display text-2xl">Studio restricted</p>
        <p className="max-w-sm text-sm text-paper/60">
          This content studio is limited to authorised Lab accounts
          (jack.sedah@gmail.com · info@jacksedah.online). Your sign-in
          {user?.email ? ` (${user.email})` : ""} is not on the allowlist.
        </p>
        <Button asChild variant="outline" className="mt-2 border-violet-soft/50 text-paper hover:bg-violet/20">
          <a href="/">Back to the site</a>
        </Button>
      </div>
    );
  }

  const group = GROUPS.find((g) => g.id === activeGroup) ?? GROUPS[0];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Studio header */}
      <header className="sticky top-0 z-30 border-b border-border bg-charcoal text-paper">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Wordmark light />
          <div className="flex items-center gap-2">
            <span className="num hidden text-[10px] tracking-[0.16em] text-paper/50 uppercase sm:inline">
              {saving
                ? "saving…"
                : dirty
                  ? "unsaved changes"
                  : lastSavedAt
                    ? `saved ${new Date(lastSavedAt).toLocaleTimeString()}`
                    : "content studio"}
            </span>
            <Button
              size="sm"
              onClick={() => void flush()}
              disabled={saving || changed.length === 0}
              className="bg-violet text-paper hover:bg-violet-soft"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              Save changes
            </Button>
            <Button asChild size="sm" variant="outline" className="border-white/20 text-paper hover:bg-white/10">
              <a href="/">View site</a>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-violet">Content studio</p>
            <h1 className="mt-2 font-serif-display text-3xl tracking-tight sm:text-4xl">
              Design &amp; edit the site
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Every headline, blurb, entry and colour on the public site is editable here.
              Changes go live instantly.
            </p>
          </div>
          <div className="flex gap-1.5">
            {(
              [
                ["content", "Content", Type],
                ["entries", "Entries", FileText],
                ["design", "Design", Palette],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium ring-1 ring-inset transition-colors",
                  tab === id
                    ? "bg-foreground text-background ring-foreground"
                    : "bg-card text-muted-foreground ring-border hover:text-foreground",
                )}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {tab === "content" && (
          <div className="mt-8 grid gap-6 lg:grid-cols-[220px_1fr]">
            {/* Group nav */}
            <nav className="grid content-start gap-1">
              {GROUPS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGroup(g.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors",
                    activeGroup === g.id
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <g.icon className="size-4" />
                  {g.label}
                  {g.fields.some((f) => overrides.has(f.key)) && (
                    <span className="ml-auto size-1.5 rounded-full bg-violet" />
                  )}
                </button>
              ))}
            </nav>

            {/* Fields */}
            <section className="thin-frame rounded-xl bg-card p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-serif-display text-xl">
                  <PenLine className="size-4 text-violet" />
                  {group.label}
                </h2>
                <span className="num text-[10px] text-muted-foreground uppercase">
                  {group.fields.length} fields
                </span>
              </div>
              <GroupEditor
                group={group}
                content={merged}
                overrides={overrides}
                onChange={(key, value) => {
                  setDraft((d) => ({ ...(d ?? content), [key]: value }));
                  setDirty(true);
                }}
                onReset={(key) => {
                  setDraft((d) => {
                    const next = { ...(d ?? content) };
                    next[key] = DEFAULTS[key] ?? "";
                    return next;
                  });
                  void resetKey({ key }).catch(() => toast.error("Reset failed"));
                  setDirty(true);
                }}
                saving={saving}
              />
            </section>
          </div>
        )}

        {tab === "entries" && (
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <section className="thin-frame rounded-xl bg-card p-6">
              <h2 className="font-serif-display text-xl">Research papers</h2>
              <p className="mt-1 mb-4 text-sm text-muted-foreground">
                Shown on the landing page's research cards.
              </p>
              <EntriesEditor collection="papers" />
            </section>
            <section className="thin-frame rounded-xl bg-card p-6">
              <h2 className="font-serif-display text-xl">Participation rungs</h2>
              <p className="mt-1 mb-4 text-sm text-muted-foreground">
                The four-rung ladder on the landing page.
              </p>
              <EntriesEditor collection="rungs" />
            </section>
          </div>
        )}

        {tab === "design" && (
          <section className="thin-frame mt-8 rounded-xl bg-card p-6">
            <ThemeEditor
              accent={snapshot?.theme?.accent ?? ""}
              mode={(snapshot?.theme?.mode as "inherit" | "dark" | "light") ?? "inherit"}
              onAccent={(hex) => {
                void saveTheme({ accent: hex, mode: (snapshot?.theme?.mode as "inherit" | "dark" | "light") ?? "inherit" })
                  .then(() => toast.success("Accent applied"))
                  .catch((e) => toast.error(e instanceof Error ? e.message : "Save failed"));
              }}
              onMode={(m) => {
                void saveTheme({
                  accent: snapshot?.theme?.accent ?? "",
                  mode: m,
                })
                  .then(() => toast.success(`Mode: ${m}`))
                  .catch((e) => toast.error(e instanceof Error ? e.message : "Save failed"));
              }}
            />
            <p className="mt-6 border-t border-border pt-4 text-xs text-muted-foreground">
              The site reads the accent and mode live — flip to{" "}
              <span className="font-semibold text-foreground">dark</span> to preview the obsidian
              look across every page, or keep{" "}
              <span className="font-semibold text-foreground">light</span> for paper surfaces with
              black section blocks.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
