import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  FolderOpen,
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
  Upload,
  Layers,
  FileText,
  Rocket,
  Image,
  ListTree,
  LayoutTemplate,
  Info,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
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
  {
    id: "navigation",
    label: "Navigation",
    icon: ListTree,
    fields: [
      { key: "nav.home", label: "Home" },
      { key: "nav.observatory", label: "Observatory" },
      { key: "nav.policy-tracker", label: "Policy Tracker" },
      { key: "nav.radar", label: "Radar" },
      { key: "nav.youth-participation", label: "Youth Participation" },
      { key: "nav.regional-comparisons", label: "Regional Comparisons" },
      { key: "nav.research", label: "Research" },
      { key: "nav.projects", label: "Projects" },
      { key: "nav.about", label: "About" },
      { key: "nav.resourcesLabel", label: "Resources dropdown label" },
      { key: "nav.exploreData", label: "“Explore the Data” button" },
      { key: "nav.signIn", label: "“Sign in” button" },
      { key: "nav.briefingRoom", label: "“Briefing room” label" },
      { key: "nav.signOut", label: "“Sign out” label" },
    ],
  },
  {
    id: "resources",
    label: "Resources dropdown",
    icon: ListTree,
    fields: [
      { key: "resources.indicators.label", label: "Indicators — label" },
      { key: "resources.indicators.desc", label: "Indicators — description" },
      { key: "resources.documents.label", label: "Documents — label" },
      { key: "resources.documents.desc", label: "Documents — description" },
      { key: "resources.timeline.label", label: "Chronology — label" },
      { key: "resources.timeline.desc", label: "Chronology — description" },
      { key: "resources.methodology.label", label: "Methodology — label" },
      { key: "resources.methodology.desc", label: "Methodology — description" },
      { key: "resources.glossary.label", label: "Glossary — label" },
      { key: "resources.glossary.desc", label: "Glossary — description" },
    ],
  },
  {
    id: "footer",
    label: "Footer links",
    icon: ListTree,
    fields: [
      { key: "footer.col1.title", label: "Column 1 — title" },
      { key: "footer.col1.l1", label: "Column 1 — link 1" },
      { key: "footer.col1.l2", label: "Column 1 — link 2" },
      { key: "footer.col1.l3", label: "Column 1 — link 3" },
      { key: "footer.col1.l4", label: "Column 1 — link 4" },
      { key: "footer.col1.l5", label: "Column 1 — link 5" },
      { key: "footer.col2.title", label: "Column 2 — title" },
      { key: "footer.col2.l1", label: "Column 2 — link 1" },
      { key: "footer.col2.l2", label: "Column 2 — link 2" },
      { key: "footer.col2.l3", label: "Column 2 — link 3" },
      { key: "footer.col2.l4", label: "Column 2 — link 4" },
      { key: "footer.col3.title", label: "Column 3 — title" },
      { key: "footer.col3.l1", label: "Column 3 — link 1" },
      { key: "footer.col3.l2", label: "Column 3 — link 2" },
      { key: "footer.col3.l3", label: "Column 3 — link 3" },
      { key: "footer.col3.l4", label: "Column 3 — link 4" },
      { key: "footer.col3.l5", label: "Column 3 — link 5" },
      { key: "footer.cartography", label: "Cartography note" },
      { key: "footer.copyright", label: "Copyright note" },
    ],
  },
  {
    id: "pageIntros",
    label: "Page intros — data pages",
    icon: LayoutTemplate,
    fields: [
      { key: "intro.observatory.eyebrow", label: "Observatory — eyebrow" },
      { key: "intro.observatory.title", label: "Observatory — title", multiline: true },
      { key: "intro.observatory.lede", label: "Observatory — lede", multiline: true },
      { key: "intro.tracker.eyebrow", label: "Policy Tracker — eyebrow" },
      { key: "intro.tracker.title", label: "Policy Tracker — title", multiline: true },
      { key: "intro.tracker.lede", label: "Policy Tracker — lede", multiline: true },
      { key: "intro.participation.eyebrow", label: "Youth Participation — eyebrow" },
      { key: "intro.participation.title", label: "Youth Participation — title", multiline: true },
      { key: "intro.participation.lede", label: "Youth Participation — lede", multiline: true },
      { key: "intro.comparisons.eyebrow", label: "Regional Comparisons — eyebrow" },
      { key: "intro.comparisons.title", label: "Regional Comparisons — title", multiline: true },
      { key: "intro.comparisons.lede", label: "Regional Comparisons — lede", multiline: true },
    ],
  },
  {
    id: "pageIntros2",
    label: "Page intros — lab pages",
    icon: LayoutTemplate,
    fields: [
      { key: "intro.research.eyebrow", label: "Research — eyebrow" },
      { key: "intro.research.title", label: "Research — title", multiline: true },
      { key: "intro.research.lede", label: "Research — lede", multiline: true },
      { key: "intro.projects.eyebrow", label: "Projects — eyebrow" },
      { key: "intro.projects.title", label: "Projects — title", multiline: true },
      { key: "intro.projects.lede", label: "Projects — lede", multiline: true },
      { key: "intro.about.eyebrow", label: "About — eyebrow" },
      { key: "intro.about.title", label: "About — title", multiline: true },
      { key: "intro.about.lede", label: "About — lede", multiline: true },
      { key: "intro.radar.title", label: "Radar — title" },
      { key: "intro.radar.lede", label: "Radar — lede", multiline: true },
    ],
  },
  {
    id: "pageIntros3",
    label: "Page intros — library pages",
    icon: LayoutTemplate,
    fields: [
      { key: "intro.indicators.eyebrow", label: "Indicators — eyebrow" },
      { key: "intro.indicators.title", label: "Indicators — title", multiline: true },
      { key: "intro.indicators.lede", label: "Indicators — lede", multiline: true },
      { key: "intro.documents.eyebrow", label: "Documents — eyebrow" },
      { key: "intro.documents.title", label: "Documents — title", multiline: true },
      { key: "intro.documents.lede", label: "Documents — lede", multiline: true },
      { key: "intro.timeline.eyebrow", label: "Chronology — eyebrow" },
      { key: "intro.timeline.title", label: "Chronology — title", multiline: true },
      { key: "intro.timeline.lede", label: "Chronology — lede", multiline: true },
      { key: "intro.methodology.eyebrow", label: "Methodology — eyebrow" },
      { key: "intro.methodology.title", label: "Methodology — title", multiline: true },
      { key: "intro.methodology.lede", label: "Methodology — lede", multiline: true },
      { key: "intro.glossary.eyebrow", label: "Glossary — eyebrow" },
      { key: "intro.glossary.title", label: "Glossary — title", multiline: true },
      { key: "intro.glossary.lede", label: "Glossary — lede", multiline: true },
    ],
  },
  {
    id: "authDash",
    label: "Sign-in & dashboard",
    icon: Info,
    fields: [
      { key: "auth.eyebrow", label: "Sign-in — eyebrow" },
      { key: "auth.title", label: "Sign-in — title" },
      { key: "auth.lede", label: "Sign-in — lede", multiline: true },
      { key: "intro.dashboard.title", label: "Dashboard — title" },
      { key: "intro.dashboard.lede", label: "Dashboard — lede", multiline: true },
      { key: "country.unknownTitle", label: "Country profile — unknown title", multiline: true },
      { key: "country.backLabel", label: "Country profile — back button" },
      { key: "country.noRecord", label: "Country profile — no-record note", multiline: true },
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
  kind?: string;
  meta?: string;
  body?: string;
  href?: string;
  order: number;
}

function EntriesEditor({ collection }: { collection: "papers" | "rungs" }) {
  const snapshot = useQuery(api.cms.snapshot, {});
  const save = useMutation(api.cms.saveEntry);
  const remove = useMutation(api.cms.deleteEntry);
  const [draft, setDraft] = useState<{
    id: string | null;
    title: string;
    kind: string;
    meta: string;
    body: string;
    href: string;
  }>({ id: null, title: "", kind: "", meta: "", body: "", href: "" });

  const rows: EntryRow[] = useMemo(
    () => (snapshot?.entries?.[collection] as EntryRow[] | undefined) ?? [],
    [snapshot, collection],
  );

  const label = collection === "papers" ? "Research papers" : "Participation rungs";
  const usesKind = collection === "papers";
  const usesMeta = collection === "papers";
  const usesBody = collection === "rungs";

  const add = async () => {
    if (!draft.title.trim()) {
      toast.error("Give the entry a title first.");
      return;
    }
    try {
      await save({
        id: draft.id ? (draft.id as Id<"cmsEntries">) : undefined,
        collection,
        title: draft.title.trim(),
        kind: usesKind ? draft.kind.trim() || undefined : undefined,
        meta: usesMeta ? draft.meta.trim() || undefined : undefined,
        body: usesBody ? draft.body.trim() || undefined : undefined,
        href: draft.href.trim() || undefined,
        order: draft.id
          ? (rows.find((r) => r._id === draft.id)?.order ?? rows.length)
          : rows.length,
      });
      setDraft({ id: null, title: "", kind: "", meta: "", body: "", href: "" });
      toast.success(draft.id ? "Entry updated" : "Entry added");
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
                <p className="num truncate text-[11px] text-muted-foreground">
                  {[r.kind, r.meta].filter(Boolean).join(" · ") || r.body || ""}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground hover:text-foreground"
                onClick={() =>
                  setDraft({
                    id: r._id,
                    title: r.title,
                    kind: r.kind ?? "",
                    meta: r.meta ?? "",
                    body: r.body ?? "",
                    href: r.href ?? "",
                  })
                }
                aria-label={`Edit ${r.title}`}
              >
                <PenLine className="size-4" />
              </Button>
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
        {usesKind && (
          <Input
            placeholder="Kind (e.g. Working paper, Methods brief)"
            value={draft.kind}
            onChange={(e) => setDraft((d) => ({ ...d, kind: e.target.value }))}
            className="bg-card"
          />
        )}
        {usesMeta && (
          <Input
            placeholder="Meta line (countries · pages)"
            value={draft.meta}
            onChange={(e) => setDraft((d) => ({ ...d, meta: e.target.value }))}
            className="bg-card"
          />
        )}
        {usesBody && (
          <Textarea
            rows={3}
            placeholder="Body — the text shown on the card"
            value={draft.body}
            onChange={(e) => setDraft((d) => ({ ...d, body: e.target.value }))}
            className="resize-y bg-card"
          />
        )}
        <Input
          placeholder="Link href (optional)"
          value={draft.href}
          onChange={(e) => setDraft((d) => ({ ...d, href: e.target.value }))}
          className="bg-card"
        />
        <div className="flex items-center gap-2">
          <Button onClick={add} className="w-fit bg-violet text-paper hover:bg-violet-soft">
            {draft.id ? <Save className="size-4" /> : <Plus className="size-4" />}
            {draft.id ? "Save changes" : "Add entry"}
          </Button>
          {draft.id && (
            <Button
              variant="outline"
              onClick={() =>
                setDraft({ id: null, title: "", kind: "", meta: "", body: "", href: "" })
              }
            >
              Cancel
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Assets editor — logo, favicon, browser tab title, meta description  */
/* ------------------------------------------------------------------ */

function AssetsEditor({
  assets,
  onChange,
  onUpload,
}: {
  assets: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onUpload: (key: string, url: string) => void | Promise<void>;
}) {
  const fields: { key: string; label: string; hint: string; multiline?: boolean }[] = [
    {
      key: "assets.logoUrl",
      label: "Logo image",
      hint:
        "Upload a logo from your device (or paste a URL). Leave empty to use the built-in wordmark glyph. Shown in the header, footer and sign-in page. PNG or SVG with a transparent background works best.",
    },
    {
      key: "assets.faviconUrl",
      label: "Favicon (web icon)",
      hint:
        "Upload the icon browsers show on the tab and in bookmarks (or paste a URL). Default: /logo.svg. Square SVG or PNG works best.",
    },
    {
      key: "assets.siteTitle",
      label: "Browser tab title",
      hint: "The text in the browser tab and search results.",
    },
    {
      key: "assets.metaDescription",
      label: "Meta description",
      hint: "The summary shown under the site name in search results.",
      multiline: true,
    },
  ];
  return (
    <div className="grid gap-4">
      <div className="thin-frame rounded-lg bg-muted/40 p-4">
        <p className="eyebrow text-violet">Preview</p>
        <div className="mt-3 flex items-center gap-3">
          <img
            src={assets["assets.logoUrl"] || "/logo.svg"}
            alt="Current logo"
            className="size-10 rounded-md border border-border bg-card object-contain p-1"
            onError={(e) => {
              (e.target as HTMLImageElement).style.opacity = "0.3";
            }}
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {assets["assets.siteTitle"] || "Youth Policy & Governance Lab"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {assets["assets.faviconUrl"] || "/logo.svg"} — favicon
            </p>
          </div>
        </div>
      </div>
      {fields.map((f) => {
        const isImageField = f.key === "assets.logoUrl" || f.key === "assets.faviconUrl";
        return (
          <div key={f.key} className="grid gap-1.5">
            <label htmlFor={`a-${f.key}`} className="text-[13px] font-medium text-foreground">
              {f.label}
            </label>
            {isImageField ? (
              <UploadField
                value={assets[f.key] ?? ""}
                onChange={(url) => onChange(f.key, url)}
                onUploaded={(url) => onUpload(f.key, url)}
                placeholder="Upload an image or paste its URL"
              />
            ) : f.multiline ? (
              <Textarea
                id={`a-${f.key}`}
                rows={2}
                value={assets[f.key] ?? ""}
                onChange={(e) => onChange(f.key, e.target.value)}
                className="resize-y bg-card"
              />
            ) : (
              <Input
                id={`a-${f.key}`}
                value={assets[f.key] ?? ""}
                onChange={(e) => onChange(f.key, e.target.value)}
                className="bg-card"
              />
            )}
            <p className="text-[11px] leading-relaxed text-muted-foreground">{f.hint}</p>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Uploads — files are POSTed straight to Convex storage, then          */
/* registered in the media library so the URL can be reused anywhere.   */
/* ------------------------------------------------------------------ */

function useUploader() {
  const generateUploadUrl = useMutation(api.cms.generateUploadUrl);
  const saveFile = useMutation(api.cms.saveFile);
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File): Promise<string> => {
    setUploading(true);
    try {
      const postUrl = await generateUploadUrl({});
      const res = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      if (!res.ok) throw new Error(`Upload failed (${res.status})`);
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      const saved = await saveFile({
        storageId,
        name: file.name,
        contentType: file.type || "application/octet-stream",
        size: file.size,
      });
      return saved.url;
    } finally {
      setUploading(false);
    }
  };

  return { upload, uploading };
}

const IMAGE_RE = /\.(png|jpe?g|webp|gif|svg|avif)(\?|$)/i;

function isImageUrl(url: string, contentType?: string): boolean {
  if (contentType) return contentType.startsWith("image/");
  return IMAGE_RE.test(url);
}

/** URL input with an upload button, optional image preview and a picker. */
function UploadField({
  value,
  onChange,
  onUploaded,
  placeholder = "Paste a URL or upload a file",
  preview = true,
}: {
  value: string;
  onChange: (url: string) => void;
  onUploaded?: (url: string) => void | Promise<void>;
  placeholder?: string;
  preview?: boolean;
}) {
  const { upload, uploading } = useUploader();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const url = await upload(file);
      onChange(url);
      await onUploaded?.(url);
      toast.success(`${file.name} uploaded`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    }
  };

  return (
    <div className="grid gap-2">
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="bg-card"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="shrink-0"
        >
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          <span className="hidden sm:inline">{uploading ? "Uploading" : "Upload"}</span>
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {preview && value && isImageUrl(value) && (
        <img
          src={value}
          alt=""
          className="h-24 w-full rounded-md border border-border bg-muted/40 object-contain p-2"
          onError={(e) => {
            (e.target as HTMLImageElement).style.opacity = "0.25";
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Media library — every uploaded file, ready to reuse                 */
/* ------------------------------------------------------------------ */

interface MediaRow {
  _id: string;
  name: string;
  url: string;
  contentType: string;
  size: number;
  uploadedAt: number;
}

function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function MediaLibrary() {
  const files = useQuery(api.cms.files, {});
  const removeFile = useMutation(api.cms.deleteFile);
  const { upload, uploading } = useUploader();
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadMany = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    for (const file of Array.from(list)) {
      try {
        await upload(file);
        toast.success(`${file.name} uploaded`);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : `Could not upload ${file.name}`);
      }
    }
  };

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("URL copied");
    } catch {
      toast.error("Copy failed — select the URL manually");
    }
  };

  const rows = (files ?? []) as MediaRow[];

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-xl text-sm text-muted-foreground">
          Upload photos, logos, icons or documents straight from your device. Everything here is
          stored in the database and can be dropped into any page section, the logo or the
          favicon by copying its URL.
        </p>
        <Button
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="bg-violet text-paper hover:bg-violet-soft"
        >
          {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
          Upload files
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            void uploadMany(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {rows.length === 0 ? (
        <div className="grid place-items-center gap-2 rounded-lg border border-dashed border-border py-14 text-center">
          <FolderOpen className="size-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            No files yet. Upload a photo to get started.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((f) => (
            <li key={f._id} className="thin-frame overflow-hidden rounded-lg bg-card">
              <div className="grid h-32 place-items-center overflow-hidden border-b border-border bg-muted/40">
                {isImageUrl(f.url, f.contentType) ? (
                  <img src={f.url} alt={f.name} className="h-full w-full object-cover" />
                ) : (
                  <FileText className="size-7 text-muted-foreground" />
                )}
              </div>
              <div className="grid gap-2 p-3">
                <p className="truncate text-[13px] font-medium" title={f.name}>
                  {f.name}
                </p>
                <p className="num text-[10px] tracking-wide text-muted-foreground uppercase">
                  {fmtSize(f.size)} · {new Date(f.uploadedAt).toLocaleDateString()}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 flex-1 text-[11px]"
                    onClick={() => void copy(f.url)}
                  >
                    <Copy className="size-3" />
                    Copy URL
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 text-muted-foreground hover:text-destructive"
                    aria-label={`Delete ${f.name}`}
                    onClick={() => {
                      void removeFile({ id: f._id as Id<"cmsFiles"> })
                        .then(() => toast("File deleted"))
                        .catch((e) =>
                          toast.error(e instanceof Error ? e.message : "Could not delete file"),
                        );
                    }}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pages & tabs — build whole pages out of ordered sections            */
/* ------------------------------------------------------------------ */

interface PageSectionDraft {
  id: string;
  type: string;
  eyebrow?: string;
  heading?: string;
  body?: string;
  imageUrl?: string;
  items?: string[];
}

interface PageDraft {
  _id?: string;
  slug: string;
  title: string;
  navLabel: string;
  eyebrow: string;
  lede: string;
  group: string;
  order: number;
  published: boolean;
  sections: PageSectionDraft[];
}

const SECTION_TYPES: { id: string; label: string }[] = [
  { id: "text", label: "Text" },
  { id: "split", label: "Text + photo" },
  { id: "image", label: "Photo" },
  { id: "quote", label: "Pull quote" },
  { id: "list", label: "List" },
];

const PAGE_GROUPS: { id: string; label: string; hint: string }[] = [
  { id: "main", label: "Main nav", hint: "Shown as a tab beside the primary navigation" },
  { id: "resources", label: "Resources menu", hint: "Inside the Resources dropdown" },
  { id: "hidden", label: "Not in nav", hint: "Reachable by direct link only" },
];

const BLANK_PAGE: PageDraft = {
  slug: "",
  title: "",
  navLabel: "",
  eyebrow: "",
  lede: "",
  group: "main",
  order: 0,
  published: false,
  sections: [],
};

interface PageRow {
  _id: string;
  slug: string;
  title: string;
  navLabel?: string;
  eyebrow?: string;
  lede?: string;
  group: string;
  order: number;
  published: boolean;
  sections: PageSectionDraft[];
}

function toDraft(row: PageRow): PageDraft {
  return {
    _id: row._id,
    slug: row.slug,
    title: row.title,
    navLabel: row.navLabel ?? "",
    eyebrow: row.eyebrow ?? "",
    lede: row.lede ?? "",
    group: row.group,
    order: row.order,
    published: row.published,
    sections: (row.sections ?? []).map((s) => ({ ...s, items: s.items ? [...s.items] : undefined })),
  };
}

function SectionFields({
  section,
  onChange,
}: {
  section: PageSectionDraft;
  onChange: (patch: Partial<PageSectionDraft>) => void;
}) {
  const type = section.type;
  const showEyebrow = type !== "image" && type !== "quote";
  const showBody = type === "text" || type === "split" || type === "quote";
  const showImage = type === "image" || type === "split";

  return (
    <div className="grid gap-2.5">
      {showEyebrow && (
        <Input
          placeholder="Eyebrow (e.g. 07 · Policy)"
          value={section.eyebrow ?? ""}
          onChange={(e) => onChange({ eyebrow: e.target.value })}
          className="bg-card"
        />
      )}
      <Input
        placeholder={type === "image" ? "Caption" : type === "quote" ? "Attribution" : "Heading"}
        value={section.heading ?? ""}
        onChange={(e) => onChange({ heading: e.target.value })}
        className="bg-card"
      />
      {showBody && (
        <Textarea
          rows={type === "quote" ? 3 : 5}
          placeholder={
            type === "quote" ? "Quote text" : "Body copy — leave a blank line between paragraphs"
          }
          value={section.body ?? ""}
          onChange={(e) => onChange({ body: e.target.value })}
          className="resize-y bg-card"
        />
      )}
      {type === "list" && (
        <Textarea
          rows={4}
          placeholder="One item per line"
          value={(section.items ?? []).join("\n")}
          onChange={(e) => onChange({ items: e.target.value.split("\n") })}
          className="resize-y bg-card"
        />
      )}
      {showImage && (
        <UploadField
          value={section.imageUrl ?? ""}
          onChange={(url) => onChange({ imageUrl: url })}
          placeholder="Photo URL — upload from your device or paste a link"
        />
      )}
    </div>
  );
}

function PagesEditor() {
  const pages = useQuery(api.cms.allPages, {});
  const savePage = useMutation(api.cms.savePage);
  const deletePage = useMutation(api.cms.deletePage);
  const [draft, setDraft] = useState<PageDraft | null>(null);
  const [saving, setSaving] = useState(false);

  // Select the first page once the list loads.
  useEffect(() => {
    if (draft === null && pages && pages.length > 0) {
      setDraft(toDraft(pages[0] as PageRow));
    }
  }, [pages, draft]);

  const rows = (pages ?? []) as PageRow[];
  const update = (patch: Partial<PageDraft>) => setDraft((d) => (d ? { ...d, ...patch } : d));

  const updateSection = (id: string, patch: Partial<PageSectionDraft>) =>
    setDraft((d) =>
      d
        ? { ...d, sections: d.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)) }
        : d,
    );

  const addSection = (type: string) =>
    setDraft((d) =>
      d
        ? {
            ...d,
            sections: [
              ...d.sections,
              {
                id: `${type}-${Date.now().toString(36)}`,
                type,
                eyebrow: "",
                heading: "",
                body: "",
                imageUrl: "",
                items: type === "list" ? [""] : undefined,
              },
            ],
          }
        : d,
    );

  const moveSection = (index: number, direction: -1 | 1) =>
    setDraft((d) => {
      if (!d) return d;
      const next = [...d.sections];
      const target = index + direction;
      if (target < 0 || target >= next.length) return d;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...d, sections: next };
    });

  const removeSection = (id: string) =>
    setDraft((d) => (d ? { ...d, sections: d.sections.filter((s) => s.id !== id) } : d));

  const save = async () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      toast.error("Give the page a title first.");
      return;
    }
    setSaving(true);
    try {
      const res = await savePage({
        id: draft._id ? (draft._id as Id<"cmsPages">) : undefined,
        slug: draft.slug,
        title: draft.title.trim(),
        navLabel: draft.navLabel.trim() || undefined,
        eyebrow: draft.eyebrow.trim() || undefined,
        lede: draft.lede.trim() || undefined,
        group: draft.group,
        order: draft.order,
        published: draft.published,
        sections: draft.sections.map((s) => ({
          id: s.id,
          type: s.type,
          eyebrow: s.eyebrow?.trim() || undefined,
          heading: s.heading?.trim() || undefined,
          body: s.body?.trim() || undefined,
          imageUrl: s.imageUrl?.trim() || undefined,
          items: (s.items ?? []).map((i) => i.trim()).filter(Boolean),
        })),
      });
      setDraft((d) => (d ? { ...d, _id: res.id, slug: res.slug } : d));
      toast.success(draft._id ? "Page updated" : "Page created");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save the page");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!draft?._id) return;
    try {
      await deletePage({ id: draft._id as Id<"cmsPages"> });
      setDraft(null);
      toast("Page deleted");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete the page");
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
      {/* Page list */}
      <aside className="grid content-start gap-2">
        <div className="flex items-center justify-between">
          <p className="eyebrow text-violet">Pages</p>
          <Button
            size="sm"
            variant="outline"
            className="h-7 px-2 text-[11px]"
            onClick={() => setDraft({ ...BLANK_PAGE, order: rows.length })}
          >
            <Plus className="size-3" />
            New
          </Button>
        </div>
        {rows.length === 0 && (
          <p className="text-xs text-muted-foreground">No pages yet — create the first one.</p>
        )}
        {rows.map((p) => (
          <button
            key={p._id}
            type="button"
            onClick={() => setDraft(toDraft(p))}
            className={cn(
              "flex items-start gap-2 rounded-md border px-3 py-2 text-left text-sm transition-colors",
              draft?._id === p._id
                ? "border-violet/50 bg-violet/5 text-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            <span
              className={cn(
                "mt-1.5 size-1.5 shrink-0 rounded-full",
                p.published ? "bg-forest" : "bg-sand",
              )}
              title={p.published ? "Published" : "Draft"}
            />
            <span className="min-w-0">
              <span className="block truncate font-medium">{p.title}</span>
              <span className="num block truncate text-[10px] text-muted-foreground">
                /p/{p.slug} · {p.sections.length} section{p.sections.length === 1 ? "" : "s"}
              </span>
            </span>
          </button>
        ))}
      </aside>

      {/* Editor */}
      <section className="thin-frame rounded-xl bg-card p-6">
        {!draft ? (
          <div className="grid place-items-center gap-3 py-16 text-center">
            <LayoutTemplate className="size-6 text-muted-foreground" />
            <p className="max-w-sm text-sm text-muted-foreground">
              Build a new page from sections, then publish it. It appears in the nav and at
              /p/&lt;slug&gt; as soon as it is saved.
            </p>
            <Button
              onClick={() => setDraft({ ...BLANK_PAGE, order: rows.length })}
              className="bg-violet text-paper hover:bg-violet-soft"
            >
              <Plus className="size-4" />
              Create a page
            </Button>
          </div>
        ) : (
          <div className="grid gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif-display text-xl">
                <PenLine className="size-4 text-violet" />
                {draft._id ? "Edit page" : "New page"}
              </h2>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Switch
                    checked={draft.published}
                    onCheckedChange={(v) => update({ published: v })}
                  />
                  {draft.published ? (
                    <span className="inline-flex items-center gap-1 text-forest">
                      <Eye className="size-3" /> Published
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <EyeOff className="size-3" /> Draft
                    </span>
                  )}
                </label>
                {draft._id && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                    aria-label="Delete page"
                    onClick={() => void remove()}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
                <Button
                  onClick={() => void save()}
                  disabled={saving}
                  className="bg-violet text-paper hover:bg-violet-soft"
                >
                  {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                  {draft._id ? "Save page" : "Create page"}
                </Button>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                placeholder="Page title"
                value={draft.title}
                onChange={(e) => update({ title: e.target.value })}
                className="bg-card"
              />
              <Input
                placeholder="URL slug — /p/…"
                value={draft.slug}
                onChange={(e) => update({ slug: e.target.value })}
                className="num bg-card"
              />
              <Input
                placeholder="Nav label (shorter tab label)"
                value={draft.navLabel}
                onChange={(e) => update({ navLabel: e.target.value })}
                className="bg-card"
              />
              <Input
                placeholder="Eyebrow (e.g. 07 · Policy)"
                value={draft.eyebrow}
                onChange={(e) => update({ eyebrow: e.target.value })}
                className="bg-card"
              />
            </div>
            <Textarea
              rows={2}
              placeholder="Lede — the intro paragraph under the page title"
              value={draft.lede}
              onChange={(e) => update({ lede: e.target.value })}
              className="resize-y bg-card"
            />

            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <div>
                <p className="mb-2 text-[13px] font-medium">Where the tab lives</p>
                <div className="flex flex-wrap gap-2">
                  {PAGE_GROUPS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      title={g.hint}
                      onClick={() => update({ group: g.id })}
                      className={cn(
                        "rounded-md px-3 py-1.5 text-xs font-medium ring-1 ring-inset transition-colors",
                        draft.group === g.id
                          ? "bg-violet text-paper ring-violet"
                          : "bg-card text-muted-foreground ring-border hover:text-foreground",
                      )}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-[13px] font-medium">Menu order</p>
                <Input
                  type="number"
                  value={draft.order}
                  onChange={(e) => update({ order: Number(e.target.value) || 0 })}
                  className="num w-24 bg-card"
                />
              </div>
            </div>

            <div className="border-t border-border pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-medium">Sections</p>
                  <p className="text-[11px] text-muted-foreground">
                    Stacked top to bottom on the public page.
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {SECTION_TYPES.map((t) => (
                    <Button
                      key={t.id}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-[11px]"
                      onClick={() => addSection(t.id)}
                    >
                      <Plus className="size-3" />
                      {t.label}
                    </Button>
                  ))}
                </div>
              </div>

              {draft.sections.length === 0 ? (
                <p className="mt-4 rounded-md border border-dashed border-border px-4 py-6 text-center text-xs text-muted-foreground">
                  No sections yet. Add text, photos, splits, quotes or lists above.
                </p>
              ) : (
                <ul className="mt-4 grid gap-3">
                  {draft.sections.map((s, i) => (
                    <li key={s.id} className="rounded-lg border border-border bg-muted/25 p-3">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="num flex items-center gap-2 text-[10px] font-semibold tracking-[0.14em] text-violet uppercase">
                          {String(i + 1).padStart(2, "0")} ·{" "}
                          {SECTION_TYPES.find((t) => t.id === s.type)?.label ?? s.type}
                        </span>
                        <div className="flex items-center gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            aria-label="Move section up"
                            disabled={i === 0}
                            onClick={() => moveSection(i, -1)}
                          >
                            <ArrowUp className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7"
                            aria-label="Move section down"
                            disabled={i === draft.sections.length - 1}
                            onClick={() => moveSection(i, 1)}
                          >
                            <ArrowDown className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-muted-foreground hover:text-destructive"
                            aria-label="Remove section"
                            onClick={() => removeSection(s.id)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                      <SectionFields
                        section={s}
                        onChange={(patch) => updateSection(s.id, patch)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </section>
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

type Tab = "content" | "pages" | "entries" | "media" | "assets" | "design";

export default function Cms() {
  const { user, isLoading } = useAuth();
  const allowed = Boolean(user?.email && isEmailAllowed(user.email));
  const content = useSiteContent();
  const snapshot = useQuery(api.cms.snapshot, {});

  const saveContent = useMutation(api.cms.saveContent);
  const saveTheme = useMutation(api.cms.saveTheme);
  const resetKey = useMutation(api.cms.resetKey);

  const ASSET_KEYS = ["assets.logoUrl", "assets.faviconUrl", "assets.siteTitle", "assets.metaDescription"];

  const handleAssetChange = (key: string, value: string) => {
    setDraft((d) => ({ ...(d ?? content), [key]: value }));
    setDirty(true);
  };

  // An uploaded logo/favicon applies immediately — no separate save step.
  const handleAssetUpload = async (key: string, url: string) => {
    setDraft((d) => ({ ...(d ?? content), [key]: url }));
    try {
      await saveContent({ updates: [{ key, value: url }] });
      toast.success("Uploaded and applied to the live site");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Uploaded, but could not apply it");
    }
  };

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
              Every headline, blurb, photo, page and colour on the public site is editable here.
              Upload files, build pages from sections, and changes go live instantly.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["content", "Content", Type],
                ["pages", "Pages & tabs", LayoutTemplate],
                ["entries", "Entries", FileText],
                ["media", "Media", FolderOpen],
                ["assets", "Logo & assets", Image],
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

        {tab === "pages" && (
          <div className="mt-8">
            <div className="mb-5 max-w-2xl">
              <h2 className="font-serif-display text-2xl">Pages, tabs & sections</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Create whole pages from sections and choose whether each one becomes a header tab,
                a Resources menu entry, or stays out of the nav. Everything is written to the
                database, so the public site and its navigation update immediately.
              </p>
            </div>
            <PagesEditor />
          </div>
        )}

        {tab === "media" && (
          <section className="thin-frame mt-8 rounded-xl bg-card p-6">
            <h2 className="font-serif-display text-xl">Media library</h2>
            <p className="mt-1 mb-4 text-sm text-muted-foreground">
              Upload photos and documents instead of copying links. Files live in the database and
              can be reused across page sections, the logo and the favicon.
            </p>
            <MediaLibrary />
          </section>
        )}

        {tab === "assets" && (
          <section className="thin-frame mt-8 rounded-xl bg-card p-6">
            <h2 className="font-serif-display text-xl">Logo, favicon & site identity</h2>
            <p className="mt-1 mb-4 text-sm text-muted-foreground">
              The logo shown across the site, the browser-tab icon, the tab title and
              the search-engine description — all editable here.
            </p>
            <AssetsEditor
              assets={merged}
              onChange={handleAssetChange}
              onUpload={handleAssetUpload}
            />
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <p className="num text-[10px] tracking-wide text-muted-foreground uppercase">
                {saving ? "Saving…" : "Press save changes to publish"}
              </p>
            </div>
          </section>
        )}

        {tab === "entries" && (
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <section className="thin-frame rounded-xl bg-card p-6">
              <h2 className="font-serif-display text-xl">Research papers</h2>
              <p className="mt-1 mb-4 text-sm text-muted-foreground">
                These entries feed the research cards on the landing page — add, edit or remove
                one and the public cards update immediately. Empty means the built-in copy shows.
              </p>
              <EntriesEditor collection="papers" />
            </section>
            <section className="thin-frame rounded-xl bg-card p-6">
              <h2 className="font-serif-display text-xl">Participation rungs</h2>
              <p className="mt-1 mb-4 text-sm text-muted-foreground">
                These entries replace the participation ladder copy on the landing page, in order.
                Empty means the built-in rungs show.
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
