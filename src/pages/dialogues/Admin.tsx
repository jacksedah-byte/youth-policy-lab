import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Loader2, LogOut, Plus, Save, Search, ShieldCheck, Trash2, Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuth } from "@/hooks/use-auth";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { EVENT, PROGRAMME_FORMATS, RESOURCE_CATEGORIES, ARTICLE_CATEGORIES, SPEAKER_CATEGORIES, PARTNER_CATEGORIES } from "@/lib/dialogues/content";
import { KpdMark } from "@/components/dialogues/KpdShell";

type Tab =
  | "overview"
  | "registrations"
  | "programme"
  | "speakers"
  | "partnerships"
  | "media"
  | "resources"
  | "comms"
  | "edition";

export default function DialoguesAdminPage() {
  return (
    <RequireAuth
      title="Kenya Policy Dialogues operations"
      description="Sign in with an authorised Lab account to manage registrations, the programme and the partner register."
    >
      <DialoguesAdmin />
    </RequireAuth>
  );
}

const inp =
  "w-full border border-[#172C42]/20 bg-white px-3 py-2 text-[13px] text-[#172C42] outline-none focus:border-[#1A8F52]";
const lbl = "block text-[10px] font-semibold uppercase tracking-[0.1em] text-[#172C42]/55";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className={lbl}>{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function DialoguesAdmin() {
  const caps = useQuery(api.dialogues.myCapabilities);
  const [tab, setTab] = useState<Tab>("overview");
  const { user, signOut } = useAuth();

  if (caps === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6F0]">
        <Loader2 className="size-5 animate-spin text-[#172C42]/40" />
      </div>
    );
  }

  if (!caps.signedIn || caps.capabilities.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6F0] p-6">
        <div className="max-w-md border border-[#172C42]/15 bg-white p-8 text-center">
          <ShieldCheck className="mx-auto size-6 text-[#b07d1f]" />
          <p className="kpd-display mt-3 text-lg font-semibold text-[#172C42]">No event operations access</p>
          <p className="mt-2 text-[13px] leading-relaxed text-[#172C42]/60">
            Your account is signed in ({caps.email ?? user?.email}) but is not assigned an event role. Ask a super
            administrator to assign a role such as events administrator or partnerships administrator.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/dialogues" className="border border-[#172C42]/25 px-4 py-2 text-[12px] font-semibold text-[#172C42]">
              Event website
            </Link>
            <button type="button" onClick={() => signOut()} className="bg-[#172C42] px-4 py-2 text-[12px] font-semibold text-[#FAF6F0]">
              Sign out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { key: Tab; label: string; cap: string }[] = [
    { key: "overview", label: "Overview", cap: "overview" },
    { key: "registrations", label: "Registrations", cap: "registrations" },
    { key: "programme", label: "Programme", cap: "programme" },
    { key: "speakers", label: "Speakers", cap: "speakers" },
    { key: "partnerships", label: "Partnerships", cap: "partnerships" },
    { key: "media", label: "Media", cap: "media" },
    { key: "resources", label: "Resources", cap: "resources" },
    { key: "comms", label: "Communications", cap: "comms" },
    { key: "edition", label: "Edition & access", cap: "settings" },
  ];
  const visible = tabs.filter((t) => caps.capabilities.includes(t.cap as never));
  const active = visible.find((t) => t.key === tab) ? tab : visible[0]?.key ?? "overview";

  return (
    <div className="kpd min-h-screen bg-[#FAF6F0]">
      <header className="border-b border-[#172C42]/12 bg-[#172C42] text-[#FAF6F0]">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <KpdMark tone="light" size={30} />
            <div>
              <p className="kpd-display text-[12px] font-semibold tracking-[0.06em]">KENYA POLICY DIALOGUES — OPERATIONS</p>
              <p className="text-[10px] tracking-wide text-[#FAF6F0]/50 uppercase">
                {EVENT.edition} · {caps.email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/dialogues" className="border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-[#FAF6F0]/80 hover:border-[#33CC7A]">
              Public site
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-[#FAF6F0]/80 hover:border-[#33CC7A]"
            >
              <LogOut className="size-3" /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        <nav className="flex shrink-0 gap-1 overflow-x-auto lg:w-52 lg:flex-col" aria-label="Operations sections">
          {visible.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "kpd-display whitespace-nowrap px-3 py-2 text-left text-[12px] font-medium transition-colors",
                active === t.key ? "bg-[#172C42] text-[#FAF6F0]" : "text-[#172C42]/65 hover:bg-[#172C42]/5",
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="min-w-0 flex-1">
          {active === "overview" && <Overview />}
          {active === "registrations" && <Registrations />}
          {active === "programme" && <ProgrammeManager />}
          {active === "speakers" && <SpeakerManager />}
          {active === "partnerships" && <PartnershipManager />}
          {active === "media" && <MediaManager />}
          {active === "resources" && <ResourceManager />}
          {active === "comms" && <CommsManager />}
          {active === "edition" && <EditionManager />}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

function Stat({ label, value, note }: { label: string; value: number | string; note?: string }) {
  return (
    <div className="border border-[#172C42]/12 bg-white p-4">
      <p className="text-[10px] font-semibold tracking-[0.1em] text-[#172C42]/45 uppercase">{label}</p>
      <p className="kpd-display mt-1.5 text-2xl font-semibold text-[#172C42]">{value}</p>
      {note && <p className="mt-0.5 text-[11px] text-[#172C42]/45">{note}</p>}
    </div>
  );
}

function Overview() {
  const data = useQuery(api.dialogues.adminOverview);
  const audit = useQuery(api.dialogues.adminAudit);
  if (!data) return <p className="text-[13px] text-[#172C42]/50">Loading operational records…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="kpd-display text-xl font-semibold text-[#172C42]">Operational overview</h1>
        <p className="mt-1 text-[12px] text-[#172C42]/55">
          All figures are live database records. {data.edition ? `Edition: ${data.edition.title}` : "No edition record exists yet — create one in Edition & access."}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Registrations" value={data.registrations.total} note={`${data.registrations.received} awaiting review`} />
        <Stat label="Confirmed" value={data.registrations.confirmed} note={`${data.registrations.checkedIn} checked in`} />
        <Stat label="Waitlisted" value={data.registrations.waitlisted} note={`${data.registrations.cancelled} cancelled`} />
        <Stat label="Subscribers" value={data.subscribers} note="consented to updates" />
        <Stat label="Speakers" value={data.speakers.total} note={`${data.speakers.confirmed} confirmed · ${data.speakers.published} published`} />
        <Stat label="Sessions" value={data.sessions.total} note={`${data.sessions.published} published`} />
        <Stat label="Partnership enquiries" value={data.partnershipEnquiries.total} note={`${data.partnershipEnquiries.new} new · ${data.partnershipEnquiries.agreed} agreed`} />
        <Stat label="Approved partners" value={data.partners.approved} note={`${data.partners.total} records`} />
        <Stat label="Media applications" value={data.media.total} note={`${data.media.pending} pending`} />
        <Stat label="Resources" value={data.resources.total} note={`${data.resources.published} published`} />
        <Stat label="Articles" value={data.articles.total} note={`${data.articles.published} published`} />
        <Stat label="Edition status" value={data.edition?.status ?? "—"} note={data.edition?.dateLabel ?? "date unconfirmed"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-[#172C42]/12 bg-white p-4">
          <p className="kpd-display text-[12px] font-semibold text-[#172C42]">Attendee categories</p>
          {Object.keys(data.registrations.byCategory).length === 0 ? (
            <p className="mt-2 text-[12px] text-[#172C42]/45">No registrations recorded.</p>
          ) : (
            <ul className="mt-2 space-y-1.5">
              {Object.entries(data.registrations.byCategory as Record<string, number>)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, n]) => (
                  <li key={cat} className="flex items-center justify-between gap-3 text-[12px] text-[#172C42]/70">
                    <span>{cat}</span>
                    <span className="font-semibold text-[#172C42]">{n}</span>
                  </li>
                ))}
            </ul>
          )}
        </div>
        <div className="border border-[#172C42]/12 bg-white p-4">
          <p className="kpd-display text-[12px] font-semibold text-[#172C42]">Recent administrative actions</p>
          <ul className="mt-2 space-y-1.5">
            {(audit ?? []).slice(0, 8).map((a) => (
              <li key={a._id} className="text-[11.5px] text-[#172C42]/60">
                <span className="font-semibold text-[#172C42]/80">{a.action}</span> · {a.entity} · {new Date(a.at).toLocaleString("en-GB")} · {a.actorEmail}
              </li>
            ))}
            {(audit ?? []).length === 0 && <li className="text-[12px] text-[#172C42]/45">No actions recorded yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Registrations                                                       */
/* ------------------------------------------------------------------ */

function Registrations() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const rows = useQuery(api.dialogues.adminRegistrations, {
    search: search || undefined,
    status: status === "all" ? undefined : status,
  });
  const update = useMutation(api.dialogues.adminUpdateRegistration);

  function exportCsv() {
    if (!rows || rows.length === 0) return;
    const header = ["Reference", "Name", "Email", "Phone", "Organisation", "Role", "Country", "County", "Category", "Status", "Attendance", "Created"];
    const lines = rows.map((r) =>
      [r.reference, r.name, r.email, r.phone, r.organisation, r.jobTitle, r.country, r.county ?? "", r.category, r.status, r.attendance, new Date(r.createdAt).toISOString()]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );
    const blob = new Blob([[header.join(","), ...lines].join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kpd-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="kpd-display text-xl font-semibold text-[#172C42]">Registrations</h1>
          <p className="mt-1 text-[12px] text-[#172C42]/55">Search, confirm, waitlist, cancel, check in and export. {rows?.length ?? 0} records shown.</p>
        </div>
        <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 bg-[#172C42] px-3 py-2 text-[11.5px] font-semibold text-[#FAF6F0]">
          <Download className="size-3.5" /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#172C42]/35" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Name, email, organisation, reference" className={cn(inp, "pl-9")} />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={cn(inp, "w-44")}>
          {["all", "received", "confirmed", "waitlisted", "cancelled"].map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto border border-[#172C42]/12 bg-white">
        <table className="w-full min-w-[860px] text-left text-[12px]">
          <thead className="bg-[#FAF6F0] text-[10px] tracking-[0.08em] text-[#172C42]/50 uppercase">
            <tr>
              {["Participant", "Organisation", "Category", "Status", "Attendance", "Actions"].map((h) => (
                <th key={h} className="px-3 py-2 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(rows ?? []).map((r) => (
              <tr key={r._id} className="border-t border-[#172C42]/8">
                <td className="px-3 py-2">
                  <p className="font-semibold text-[#172C42]">{r.name}</p>
                  <p className="text-[11px] text-[#172C42]/50">{r.email}</p>
                  <p className="text-[10px] tracking-wide text-[#1A8F52]">{r.reference}</p>
                </td>
                <td className="px-3 py-2 text-[#172C42]/70">
                  {r.organisation}
                  <p className="text-[11px] text-[#172C42]/45">{r.jobTitle}</p>
                </td>
                <td className="px-3 py-2 text-[#172C42]/60">{r.category}</td>
                <td className="px-3 py-2">
                  <select
                    value={r.status}
                    onChange={async (e) => {
                      try {
                        await update({ id: r._id, status: e.target.value });
                        toast.success("Registration updated.");
                      } catch (error) {
                        toast.error(error instanceof Error ? error.message : "Update failed.");
                      }
                    }}
                    className="border border-[#172C42]/15 bg-white px-1.5 py-1 text-[11px]"
                  >
                    {["received", "confirmed", "waitlisted", "cancelled"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await update({ id: r._id, attendance: r.attendance === "checked_in" ? "not_checked_in" : "checked_in" });
                        toast.success(r.attendance === "checked_in" ? "Checked out." : "Checked in.");
                      } catch (error) {
                        toast.error(error instanceof Error ? error.message : "Update failed.");
                      }
                    }}
                    className={cn(
                      "px-2 py-1 text-[10.5px] font-semibold uppercase",
                      r.attendance === "checked_in" ? "bg-[#1A8F52] text-white" : "border border-[#172C42]/20 text-[#172C42]/60",
                    )}
                  >
                    {r.attendance === "checked_in" ? "Checked in" : "Check in"}
                  </button>
                </td>
                <td className="px-3 py-2 text-[11px] text-[#172C42]/45">{new Date(r.createdAt).toLocaleDateString("en-GB")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {(rows ?? []).length === 0 && <p className="px-3 py-8 text-center text-[12px] text-[#172C42]/45">No registrations match.</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Programme                                                           */
/* ------------------------------------------------------------------ */

function ProgrammeManager() {
  const sessions = useQuery(api.dialogues.sessions, {});
  const themes = useQuery(api.dialogues.themes, {});
  const save = useMutation(api.dialogues.adminSaveSession);
  const remove = useMutation(api.dialogues.adminDeleteSession);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({
    title: "",
    description: "",
    format: "panel",
    themeSlug: "",
    dayLabel: "",
    startTime: "",
    endTime: "",
    room: "",
    status: "provisional",
    order: 1,
    published: false,
    objectives: "",
    policyQuestions: "",
  });

  async function submit() {
    try {
      await save({
        title: draft.title,
        description: draft.description,
        format: draft.format,
        themeSlug: draft.themeSlug || undefined,
        dayLabel: draft.dayLabel || undefined,
        startTime: draft.startTime || undefined,
        endTime: draft.endTime || undefined,
        room: draft.room || undefined,
        objectives: draft.objectives.split("\n").filter(Boolean),
        policyQuestions: draft.policyQuestions.split("\n").filter(Boolean),
        status: draft.status,
        order: Number(draft.order) || 1,
        published: draft.published,
        speakerIds: [],
      });
      toast.success("Session saved and marked as updated.");
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the session.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="kpd-display text-xl font-semibold text-[#172C42]">Programme management</h1>
          <p className="mt-1 text-[12px] text-[#172C42]/55">Sessions are published individually. Unpublished sessions never appear on the public programme.</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 bg-[#172C42] px-3 py-2 text-[11.5px] font-semibold text-[#FAF6F0]">
          <Plus className="size-3.5" /> New session
        </button>
      </div>

      <div className="divide-y divide-[#172C42]/10 border border-[#172C42]/12 bg-white">
        {(sessions ?? []).map((s) => (
          <div key={s._id} className="flex flex-wrap items-start justify-between gap-3 p-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[10px] tracking-wide uppercase">
                <span className="bg-[#FAF6F0] px-1.5 py-0.5 text-[#172C42]/55">{s.format}</span>
                <span className={s.status === "confirmed" ? "text-[#1A8F52]" : "text-[#b07d1f]"}>{s.status}</span>
                <span className={s.published ? "text-[#1A8F52]" : "text-[#172C42]/35"}>{s.published ? "published" : "hidden"}</span>
                {s.updated && <span className="text-[#172C42]/35">updated</span>}
              </div>
              <p className="mt-1 text-[13px] font-semibold text-[#172C42]">{s.title}</p>
              <p className="text-[11.5px] text-[#172C42]/45">
                #{s.order} · {s.dayLabel ?? "no day"} · {s.startTime ?? "no time"} · {(themes ?? []).find((t) => t.slug === s.themeSlug)?.shortTitle ?? "no track"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await save({
                    id: s._id,
                    title: s.title,
                    description: s.description,
                    format: s.format,
                    themeSlug: s.themeSlug,
                    dayLabel: s.dayLabel,
                    startTime: s.startTime,
                    endTime: s.endTime,
                    room: s.room,
                    objectives: s.objectives,
                    policyQuestions: s.policyQuestions,
                    status: s.status,
                    order: s.order,
                    published: !s.published,
                    speakerIds: s.speakerIds as Id<"kpdSpeakers">[],
                    moderatorId: s.moderatorId as Id<"kpdSpeakers"> | undefined,
                  });
                  toast.success(s.published ? "Session unpublished." : "Session published.");
                }}
                className="border border-[#172C42]/20 px-2 py-1 text-[10.5px] font-semibold uppercase"
              >
                {s.published ? "Unpublish" : "Publish"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await remove({ id: s._id });
                  toast.success("Session deleted.");
                }}
                className="border border-[#b07d1f]/30 px-2 py-1 text-[10.5px] font-semibold text-[#b07d1f] uppercase"
                aria-label={`Delete ${s.title}`}
              >
                <Trash2 className="size-3" />
              </button>
            </div>
          </div>
        ))}
        {(sessions ?? []).length === 0 && (
          <p className="p-6 text-center text-[12px] text-[#172C42]/45">
            No sessions yet. Load the 2027 starter structure in Edition &amp; access, then edit and publish.
          </p>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>New session</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Field label="Title">
                <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className={inp} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Description">
                <textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} className={inp} />
              </Field>
            </div>
            <Field label="Format">
              <select value={draft.format} onChange={(e) => setDraft({ ...draft, format: e.target.value })} className={inp}>
                {Object.keys(PROGRAMME_FORMATS).map((f) => (
                  <option key={f} value={f}>
                    {PROGRAMME_FORMATS[f]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Track">
              <select value={draft.themeSlug} onChange={(e) => setDraft({ ...draft, themeSlug: e.target.value })} className={inp}>
                <option value="">No track</option>
                {(themes ?? []).map((t) => (
                  <option key={t.slug} value={t.slug}>
                    {t.track}. {t.shortTitle}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Day label">
              <input value={draft.dayLabel} onChange={(e) => setDraft({ ...draft, dayLabel: e.target.value })} className={inp} placeholder="Day one" />
            </Field>
            <Field label="Room">
              <input value={draft.room} onChange={(e) => setDraft({ ...draft, room: e.target.value })} className={inp} />
            </Field>
            <Field label="Start time">
              <input value={draft.startTime} onChange={(e) => setDraft({ ...draft, startTime: e.target.value })} className={inp} placeholder="09:00" />
            </Field>
            <Field label="End time">
              <input value={draft.endTime} onChange={(e) => setDraft({ ...draft, endTime: e.target.value })} className={inp} placeholder="10:30" />
            </Field>
            <Field label="Order">
              <input type="number" value={draft.order} onChange={(e) => setDraft({ ...draft, order: Number(e.target.value) })} className={inp} />
            </Field>
            <Field label="Status">
              <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })} className={inp}>
                {["draft", "provisional", "confirmed"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Objectives (one per line)">
                <textarea rows={3} value={draft.objectives} onChange={(e) => setDraft({ ...draft, objectives: e.target.value })} className={inp} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Policy questions (one per line)">
                <textarea rows={3} value={draft.policyQuestions} onChange={(e) => setDraft({ ...draft, policyQuestions: e.target.value })} className={inp} />
              </Field>
            </div>
            <label className="flex items-center gap-2 text-[12px] text-[#172C42]/70">
              <input type="checkbox" checked={draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} className="accent-[#1A8F52]" />
              Publish on the public programme
            </label>
            <div className="flex justify-end">
              <button type="button" onClick={submit} className="inline-flex items-center gap-1.5 bg-[#172C42] px-4 py-2 text-[12px] font-semibold text-[#FAF6F0]">
                <Save className="size-3.5" /> Save session
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Speakers                                                            */
/* ------------------------------------------------------------------ */

function SpeakerManager() {
  const speakers = useQuery(api.dialogues.speakers, {});
  const all = useQuery(api.dialogues.sessions, {});
  const save = useMutation(api.dialogues.adminSaveSpeaker);
  const remove = useMutation(api.dialogues.adminDeleteSpeaker);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({
    name: "",
    designation: "",
    organisation: "",
    category: SPEAKER_CATEGORIES[0],
    bio: "",
    background: "",
    interests: "",
    publications: "",
    photoUrl: "",
    confirmation: "invited",
    featured: false,
    published: false,
    sessionSlugs: [] as string[],
    themeSlugs: [] as string[],
  });

  const confirmed = (speakers ?? []).filter((s) => s.confirmation === "confirmed" && s.published);

  async function submit() {
    try {
      await save({
        name: draft.name,
        designation: draft.designation,
        organisation: draft.organisation,
        category: draft.category,
        bio: draft.bio,
        background: draft.background || undefined,
        interests: draft.interests.split(",").map((s) => s.trim()).filter(Boolean),
        publications: draft.publications.split("\n").filter(Boolean),
        photoUrl: draft.photoUrl || undefined,
        links: [],
        sessionSlugs: draft.sessionSlugs,
        themeSlugs: draft.themeSlugs,
        confirmation: draft.confirmation,
        featured: draft.featured,
        published: draft.published,
      });
      toast.success("Speaker saved.");
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save the speaker.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="kpd-display text-xl font-semibold text-[#172C42]">Speaker management</h1>
          <p className="mt-1 text-[12px] text-[#172C42]/55">
            {confirmed.length} published public profile{confirmed.length === 1 ? "" : "s"}. Only confirmed, approved profiles appear on the public site.
          </p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 bg-[#172C42] px-3 py-2 text-[11.5px] font-semibold text-[#FAF6F0]">
          <Plus className="size-3.5" /> Add speaker
        </button>
      </div>

      <div className="divide-y divide-[#172C42]/10 border border-[#172C42]/12 bg-white">
        {(speakers ?? []).map((s) => (
          <div key={s._id} className="flex items-start justify-between gap-3 p-3">
            <div>
              <p className="text-[13px] font-semibold text-[#172C42]">{s.name}</p>
              <p className="text-[11.5px] text-[#172C42]/55">
                {s.designation} · {s.organisation}
              </p>
              <p className="mt-0.5 text-[10.5px] tracking-wide text-[#172C42]/40 uppercase">
                {s.category} · {s.confirmation} · {s.published ? "published" : "hidden"} {s.featured ? "· featured" : ""}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await save({
                    id: s._id,
                    name: s.name,
                    designation: s.designation,
                    organisation: s.organisation,
                    category: s.category,
                    bio: s.bio,
                    background: s.background,
                    interests: s.interests,
                    publications: s.publications,
                    photoUrl: s.photoUrl,
                    links: s.links,
                    sessionSlugs: s.sessionSlugs,
                    themeSlugs: s.themeSlugs,
                    confirmation: s.confirmation === "confirmed" ? "invited" : "confirmed",
                    featured: s.featured,
                    published: s.confirmation === "confirmed" ? s.published : false,
                  });
                  toast.success(s.confirmation === "confirmed" ? "Confirmation withdrawn." : "Marked confirmed.");
                }}
                className="border border-[#172C42]/20 px-2 py-1 text-[10.5px] font-semibold uppercase"
              >
                {s.confirmation === "confirmed" ? "Unconfirm" : "Confirm"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await save({
                    id: s._id,
                    name: s.name,
                    designation: s.designation,
                    organisation: s.organisation,
                    category: s.category,
                    bio: s.bio,
                    background: s.background,
                    interests: s.interests,
                    publications: s.publications,
                    photoUrl: s.photoUrl,
                    links: s.links,
                    sessionSlugs: s.sessionSlugs,
                    themeSlugs: s.themeSlugs,
                    confirmation: s.confirmation,
                    featured: s.featured,
                    published: !s.published,
                  });
                  toast.success(s.published ? "Profile unpublished." : "Profile published.");
                }}
                className="border border-[#172C42]/20 px-2 py-1 text-[10.5px] font-semibold uppercase"
              >
                {s.published ? "Unpublish" : "Publish"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await remove({ id: s._id });
                  toast.success("Speaker deleted.");
                }}
                className="border border-[#b07d1f]/30 px-2 py-1 text-[#b07d1f]"
                aria-label={`Delete ${s.name}`}
              >
                <Trash2 className="size-3" />
              </button>
            </div>
          </div>
        ))}
        {(speakers ?? []).length === 0 && <p className="p-6 text-center text-[12px] text-[#172C42]/45">No speaker records yet.</p>}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add speaker</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Full name">
              <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={inp} />
            </Field>
            <Field label="Professional designation">
              <input value={draft.designation} onChange={(e) => setDraft({ ...draft, designation: e.target.value })} className={inp} />
            </Field>
            <Field label="Organisation">
              <input value={draft.organisation} onChange={(e) => setDraft({ ...draft, organisation: e.target.value })} className={inp} />
            </Field>
            <Field label="Category">
              <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className={inp}>
                {SPEAKER_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Biography">
                <textarea rows={4} value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} className={inp} />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Professional background (optional)">
                <textarea rows={2} value={draft.background} onChange={(e) => setDraft({ ...draft, background: e.target.value })} className={inp} />
              </Field>
            </div>
            <Field label="Interests (comma separated)">
              <input value={draft.interests} onChange={(e) => setDraft({ ...draft, interests: e.target.value })} className={inp} />
            </Field>
            <Field label="Photograph URL">
              <input value={draft.photoUrl} onChange={(e) => setDraft({ ...draft, photoUrl: e.target.value })} className={inp} placeholder="https://…" />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Publications (one per line)">
                <textarea rows={2} value={draft.publications} onChange={(e) => setDraft({ ...draft, publications: e.target.value })} className={inp} />
              </Field>
            </div>
            <Field label="Sessions">
              <select
                multiple
                value={draft.sessionSlugs}
                onChange={(e) => setDraft({ ...draft, sessionSlugs: Array.from(e.target.selectedOptions).map((o) => o.value) })}
                className={cn(inp, "h-28")}
              >
                {(all ?? []).map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Confirmation">
              <select value={draft.confirmation} onChange={(e) => setDraft({ ...draft, confirmation: e.target.value })} className={inp}>
                {["invited", "confirmed", "declined"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </Field>
            <label className="flex items-center gap-2 text-[12px] text-[#172C42]/70">
              <input type="checkbox" checked={draft.featured} onChange={(e) => setDraft({ ...draft, featured: e.target.checked })} className="accent-[#1A8F52]" />
              Feature on the homepage
            </label>
            <label className="flex items-center gap-2 text-[12px] text-[#172C42]/70">
              <input type="checkbox" checked={draft.published} onChange={(e) => setDraft({ ...draft, published: e.target.checked })} className="accent-[#1A8F52]" />
              Publish profile (requires confirmation)
            </label>
            <div className="sm:col-span-2 flex justify-end">
              <button type="button" onClick={submit} className="inline-flex items-center gap-1.5 bg-[#172C42] px-4 py-2 text-[12px] font-semibold text-[#FAF6F0]">
                <Save className="size-3.5" /> Save speaker
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Partnerships                                                        */
/* ------------------------------------------------------------------ */

function PartnershipManager() {
  const enquiries = useQuery(api.dialogues.adminEnquiries);
  const partners = useQuery(api.dialogues.adminPartners);
  const packages = useQuery(api.dialogues.adminPackages);
  const updateEnquiry = useMutation(api.dialogues.adminUpdateEnquiry);
  const savePartner = useMutation(api.dialogues.adminSavePartner);
  const removePartner = useMutation(api.dialogues.adminDeletePartner);
  const savePackage = useMutation(api.dialogues.adminSavePackage);
  const [form, setForm] = useState({ name: "", category: PARTNER_CATEGORIES[0], url: "", logoUrl: "", description: "" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="kpd-display text-xl font-semibold text-[#172C42]">Partnership management</h1>
        <p className="mt-1 text-[12px] text-[#172C42]/55">Enquiries, agreements, partner logo approval and benefit records.</p>
      </div>

      <section>
        <h2 className="kpd-display text-[13px] font-semibold text-[#172C42]">Enquiries</h2>
        <div className="mt-2 divide-y divide-[#172C42]/10 border border-[#172C42]/12 bg-white">
          {(enquiries ?? []).map((e) => (
            <div key={e._id} className="p-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] font-semibold text-[#172C42]">{e.organisation}</p>
                  <p className="text-[11.5px] text-[#172C42]/55">
                    {e.contactName} · {e.email} · {e.phone}
                  </p>
                  <p className="mt-1 text-[11.5px] text-[#172C42]/60">{e.areas}</p>
                  <p className="mt-0.5 text-[11px] text-[#172C42]/45">
                    {e.interests.join(", ")} · {e.orgType} · {new Date(e.createdAt).toLocaleDateString("en-GB")}
                  </p>
                </div>
                <select
                  value={e.status}
                  onChange={async (ev) => {
                    await updateEnquiry({ id: e._id, status: ev.target.value });
                    toast.success("Enquiry status updated.");
                  }}
                  className="border border-[#172C42]/15 px-2 py-1 text-[11px]"
                >
                  {["new", "reviewing", "proposed", "agreed", "declined"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <input
                  defaultValue={e.owner ?? ""}
                  placeholder="Relationship manager"
                  onBlur={async (ev) => {
                    if (ev.target.value !== (e.owner ?? "")) {
                      await updateEnquiry({ id: e._id, owner: ev.target.value });
                      toast.success("Owner saved.");
                    }
                  }}
                  className={inp}
                />
                <input
                  defaultValue={e.notes ?? ""}
                  placeholder="Internal notes"
                  onBlur={async (ev) => {
                    if (ev.target.value !== (e.notes ?? "")) {
                      await updateEnquiry({ id: e._id, notes: ev.target.value });
                      toast.success("Notes saved.");
                    }
                  }}
                  className={inp}
                />
              </div>
            </div>
          ))}
          {(enquiries ?? []).length === 0 && <p className="p-5 text-center text-[12px] text-[#172C42]/45">No partnership enquiries yet.</p>}
        </div>
      </section>

      <section>
        <h2 className="kpd-display text-[13px] font-semibold text-[#172C42]">Approved partners</h2>
        <div className="mt-2 border border-[#172C42]/12 bg-white">
          <div className="grid gap-2 border-b border-[#172C42]/10 bg-[#FAF6F0] p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Partner name" className={inp} />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inp}>
              {PARTNER_CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} placeholder="Logo URL (approved only)" className={inp} />
            <button
              type="button"
              onClick={async () => {
                if (!form.name.trim()) {
                  toast.error("Enter the partner name.");
                  return;
                }
                await savePartner({
                  name: form.name,
                  category: form.category,
                  logoUrl: form.logoUrl || undefined,
                  url: form.url || undefined,
                  description: form.description || undefined,
                  status: "pending",
                  benefits: [],
                  published: false,
                });
                setForm({ name: "", category: PARTNER_CATEGORIES[0], url: "", logoUrl: "", description: "" });
                toast.success("Partner record created as pending. Approve before publishing.");
              }}
              className="bg-[#172C42] px-3 py-2 text-[11px] font-semibold text-[#FAF6F0]"
            >
              Add
            </button>
          </div>
          {(partners ?? []).map((p) => (
            <div key={p._id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#172C42]/8 p-3 last:border-0">
              <div>
                <p className="text-[12.5px] font-semibold text-[#172C42]">{p.name}</p>
                <p className="text-[11px] text-[#172C42]/50">
                  {p.category} · {p.status} · {p.published ? "published" : "hidden"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await savePartner({
                      id: p._id,
                      name: p.name,
                      category: p.category,
                      logoUrl: p.logoUrl,
                      url: p.url,
                      description: p.description,
                      status: p.status === "approved" ? "pending" : "approved",
                      benefits: p.benefits,
                      contactEmail: p.contactEmail,
                      published: p.status === "approved" ? p.published : true,
                    });
                    toast.success(p.status === "approved" ? "Approval withdrawn." : "Partner approved.");
                  }}
                  className="border border-[#172C42]/20 px-2 py-1 text-[10px] font-semibold uppercase"
                >
                  {p.status === "approved" ? "Revoke" : "Approve"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await removePartner({ id: p._id });
                    toast.success("Partner record deleted.");
                  }}
                  className="border border-[#b07d1f]/30 px-2 py-1 text-[#b07d1f]"
                  aria-label={`Delete ${p.name}`}
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
            </div>
          ))}
          {(partners ?? []).length === 0 && <p className="p-5 text-center text-[12px] text-[#172C42]/45">No partner records.</p>}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="kpd-display text-[13px] font-semibold text-[#172C42]">Sponsorship packages</h2>
          <button
            type="button"
            onClick={async () => {
              await savePackage({
                name: `Package ${(packages?.length ?? 0) + 1}`,
                benefits: ["Benefit to be defined"],
                speaking: false,
                exhibition: false,
                availability: "open",
                order: (packages?.length ?? 0) + 1,
                published: false,
              });
              toast.success("Draft package created.");
            }}
            className="inline-flex items-center gap-1 border border-[#172C42]/20 px-2 py-1 text-[10.5px] font-semibold uppercase"
          >
            <Plus className="size-3" /> Add package
          </button>
        </div>
        <div className="mt-2 divide-y divide-[#172C42]/10 border border-[#172C42]/12 bg-white">
          {(packages ?? []).map((p) => (
            <div key={p._id} className="flex items-center justify-between gap-2 p-3">
              <div>
                <p className="text-[12.5px] font-semibold text-[#172C42]">{p.name}</p>
                <p className="text-[11px] text-[#172C42]/50">
                  {p.benefits.length} benefits · {p.availability} · {p.published ? "published" : "hidden"}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await savePackage({
                    id: p._id,
                    name: p.name,
                    amountLabel: p.amountLabel,
                    benefits: p.benefits,
                    speaking: p.speaking,
                    exhibition: p.exhibition,
                    invitations: p.invitations,
                    availability: p.availability,
                    order: p.order,
                    published: !p.published,
                  });
                  toast.success(p.published ? "Package hidden." : "Package published.");
                }}
                className="border border-[#172C42]/20 px-2 py-1 text-[10px] font-semibold uppercase"
              >
                {p.published ? "Hide" : "Publish"}
              </button>
            </div>
          ))}
          {(packages ?? []).length === 0 && <p className="p-5 text-center text-[12px] text-[#172C42]/45">No packages configured.</p>}
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Media                                                               */
/* ------------------------------------------------------------------ */

function MediaManager() {
  const rows = useQuery(api.dialogues.adminMedia);
  const update = useMutation(api.dialogues.adminUpdateMedia);
  return (
    <div className="space-y-4">
      <h1 className="kpd-display text-xl font-semibold text-[#172C42]">Media accreditation</h1>
      <div className="divide-y divide-[#172C42]/10 border border-[#172C42]/12 bg-white">
        {(rows ?? []).map((m) => (
          <div key={m._id} className="flex flex-wrap items-start justify-between gap-2 p-3">
            <div>
              <p className="text-[13px] font-semibold text-[#172C42]">{m.name}</p>
              <p className="text-[11.5px] text-[#172C42]/55">
                {m.position} · {m.outlet} · {m.mediaCategory}
              </p>
              <p className="text-[11px] text-[#172C42]/45">
                {m.email} · {m.phone}
                {m.credentialsName ? ` · ${m.credentialsName}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] tracking-wide text-[#172C42]/40 uppercase">{m.status}</span>
              <button
                type="button"
                onClick={async () => {
                  await update({ id: m._id, status: "approved" });
                  toast.success("Accreditation approved.");
                }}
                className="border border-[#1A8F52]/40 px-2 py-1 text-[10px] font-semibold text-[#137a45] uppercase"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={async () => {
                  await update({ id: m._id, status: "declined" });
                  toast.success("Application declined.");
                }}
                className="border border-[#172C42]/20 px-2 py-1 text-[10px] font-semibold uppercase"
              >
                Decline
              </button>
            </div>
          </div>
        ))}
        {(rows ?? []).length === 0 && <p className="p-6 text-center text-[12px] text-[#172C42]/45">No media applications.</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Resources                                                           */
/* ------------------------------------------------------------------ */

function ResourceManager() {
  const rows = useQuery(api.dialogues.adminResources);
  const save = useMutation(api.dialogues.adminSaveResource);
  const remove = useMutation(api.dialogues.adminDeleteResource);
  const [form, setForm] = useState({ title: "", description: "", category: RESOURCE_CATEGORIES[0], authorOrg: EVENT.organiser, fileUrl: "" });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="kpd-display text-xl font-semibold text-[#172C42]">Resource management</h1>
        <p className="mt-1 text-[12px] text-[#172C42]/55">Publish programme documents, papers, summaries and reports. Drafts are never public.</p>
      </div>
      <div className="grid gap-2 border border-[#172C42]/12 bg-white p-3 sm:grid-cols-[1.2fr_1fr_1fr_auto]">
        <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Resource title" className={inp} />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inp}>
          {RESOURCE_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input value={form.fileUrl} onChange={(e) => setForm({ ...form, fileUrl: e.target.value })} placeholder="File or external URL" className={inp} />
        <button
          type="button"
          onClick={async () => {
            if (!form.title.trim()) {
              toast.error("Enter a title.");
              return;
            }
            await save({
              title: form.title,
              description: form.description || "Description to be added.",
              category: form.category,
              authorOrg: form.authorOrg,
              fileUrl: form.fileUrl || undefined,
              status: "draft",
            });
            setForm({ title: "", description: "", category: RESOURCE_CATEGORIES[0], authorOrg: EVENT.organiser, fileUrl: "" });
            toast.success("Draft resource created.");
          }}
          className="bg-[#172C42] px-3 py-2 text-[11px] font-semibold text-[#FAF6F0]"
        >
          Add draft
        </button>
      </div>
      <div className="divide-y divide-[#172C42]/10 border border-[#172C42]/12 bg-white">
        {(rows ?? []).map((r) => (
          <div key={r._id} className="flex flex-wrap items-center justify-between gap-2 p-3">
            <div>
              <p className="text-[12.5px] font-semibold text-[#172C42]">{r.title}</p>
              <p className="text-[11px] text-[#172C42]/50">
                {r.category} · {r.status} · {r.authorOrg}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  await save({
                    id: r._id,
                    title: r.title,
                    description: r.description,
                    category: r.category,
                    authorOrg: r.authorOrg,
                    dateLabel: r.dateLabel,
                    themeSlug: r.themeSlug,
                    sessionSlug: r.sessionSlug,
                    fileUrl: r.fileUrl,
                    externalUrl: r.externalUrl,
                    citation: r.citation,
                    status: r.status === "published" ? "draft" : "published",
                  });
                  toast.success(r.status === "published" ? "Resource unpublished." : "Resource published.");
                }}
                className="border border-[#172C42]/20 px-2 py-1 text-[10px] font-semibold uppercase"
              >
                {r.status === "published" ? "Unpublish" : "Publish"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await remove({ id: r._id });
                  toast.success("Resource deleted.");
                }}
                className="border border-[#b07d1f]/30 px-2 py-1 text-[#b07d1f]"
                aria-label={`Delete ${r.title}`}
              >
                <Trash2 className="size-3" />
              </button>
            </div>
          </div>
        ))}
        {(rows ?? []).length === 0 && <p className="p-6 text-center text-[12px] text-[#172C42]/45">No resources yet.</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Communications                                                      */
/* ------------------------------------------------------------------ */

function CommsManager() {
  const articles = useQuery(api.dialogues.adminArticles);
  const subscribers = useQuery(api.dialogues.adminSubscribers);
  const enquiries = useQuery(api.dialogues.adminEnquiriesList);
  const saveArticle = useMutation(api.dialogues.adminSaveArticle);
  const deleteArticle = useMutation(api.dialogues.adminDeleteArticle);
  const updateEnquiry = useMutation(api.dialogues.adminUpdateContactEnquiry);
  const [form, setForm] = useState({ title: "", subtitle: "", author: EVENT.organiserShort, category: ARTICLE_CATEGORIES[0], body: "" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="kpd-display text-xl font-semibold text-[#172C42]">Communications</h1>
        <p className="mt-1 text-[12px] text-[#172C42]/55">
          {subscribers?.length ?? 0} consented subscribers · {enquiries?.length ?? 0} contact enquiries. Bulk sending is not enabled here; templates and previews are prepared below.
        </p>
      </div>

      <section>
        <h2 className="kpd-display text-[13px] font-semibold text-[#172C42]">Articles and announcements</h2>
        <div className="mt-2 grid gap-2 border border-[#172C42]/12 bg-white p-3 sm:grid-cols-2">
          <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Headline" className={inp} />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inp}>
            {ARTICLE_CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} placeholder="Subtitle" className={cn(inp, "sm:col-span-2")} />
          <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} rows={4} placeholder="Body. One paragraph per line." className={cn(inp, "sm:col-span-2")} />
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={async () => {
                if (!form.title.trim() || !form.body.trim()) {
                  toast.error("A headline and body are required.");
                  return;
                }
                await saveArticle({ ...form, published: false });
                setForm({ title: "", subtitle: "", author: EVENT.organiserShort, category: ARTICLE_CATEGORIES[0], body: "" });
                toast.success("Draft created.");
              }}
              className="bg-[#172C42] px-3 py-2 text-[11px] font-semibold text-[#FAF6F0]"
            >
              Save draft
            </button>
          </div>
        </div>
        <div className="mt-2 divide-y divide-[#172C42]/10 border border-[#172C42]/12 bg-white">
          {(articles ?? []).map((a) => (
            <div key={a._id} className="flex items-center justify-between gap-2 p-3">
              <div>
                <p className="text-[12.5px] font-semibold text-[#172C42]">{a.title}</p>
                <p className="text-[11px] text-[#172C42]/50">
                  {a.category} · {a.published ? "published" : "draft"}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await saveArticle({
                      id: a._id,
                      title: a.title,
                      subtitle: a.subtitle,
                      author: a.author,
                      category: a.category,
                      body: a.body,
                      imageUrl: a.imageUrl,
                      themeSlug: a.themeSlug,
                      published: !a.published,
                      slug: a.slug,
                    });
                    toast.success(a.published ? "Article unpublished." : "Article published.");
                  }}
                  className="border border-[#172C42]/20 px-2 py-1 text-[10px] font-semibold uppercase"
                >
                  {a.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await deleteArticle({ id: a._id });
                    toast.success("Article deleted.");
                  }}
                  className="border border-[#b07d1f]/30 px-2 py-1 text-[#b07d1f]"
                  aria-label={`Delete ${a.title}`}
                >
                  <Trash2 className="size-3" />
                </button>
              </div>
            </div>
          ))}
          {(articles ?? []).length === 0 && <p className="p-5 text-center text-[12px] text-[#172C42]/45">No articles yet.</p>}
        </div>
      </section>

      <section>
        <h2 className="kpd-display text-[13px] font-semibold text-[#172C42]">Contact enquiries</h2>
        <div className="mt-2 divide-y divide-[#172C42]/10 border border-[#172C42]/12 bg-white">
          {(enquiries ?? []).map((e) => (
            <div key={e._id} className="flex flex-wrap items-start justify-between gap-2 p-3">
              <div>
                <p className="text-[12.5px] font-semibold text-[#172C42]">{e.subject}</p>
                <p className="text-[11px] text-[#172C42]/50">
                  {e.name} · {e.email} · {e.category}
                </p>
                <p className="mt-1 text-[11.5px] text-[#172C42]/60">{e.message}</p>
              </div>
              <select
                value={e.status}
                onChange={async (ev) => {
                  await updateEnquiry({ id: e._id, status: ev.target.value });
                  toast.success("Enquiry updated.");
                }}
                className="border border-[#172C42]/15 px-2 py-1 text-[11px]"
              >
                {["new", "in-progress", "answered", "closed"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
          {(enquiries ?? []).length === 0 && <p className="p-5 text-center text-[12px] text-[#172C42]/45">No contact enquiries.</p>}
        </div>
      </section>

      <section className="border border-[#172C42]/12 bg-white p-4">
        <h2 className="kpd-display text-[13px] font-semibold text-[#172C42]">Email templates and reminders</h2>
        <p className="mt-1 text-[11.5px] text-[#172C42]/55">
          Registration acknowledgement is sent by the configured email integration. Reminder schedule defaults:
          on registration, 7 days before, 3 days before, 1 day before, and a post-event follow-up. Only consented
          recipients are messaged.
        </p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-[11.5px]">
            <thead className="text-[10px] tracking-wide text-[#172C42]/45 uppercase">
              <tr>
                <th className="py-1 font-semibold">Subscriber</th>
                <th className="py-1 font-semibold">Email</th>
                <th className="py-1 font-semibold">Source</th>
              </tr>
            </thead>
            <tbody>
              {(subscribers ?? []).slice(0, 12).map((s) => (
                <tr key={s._id} className="border-t border-[#172C42]/8">
                  <td className="py-1 text-[#172C42]/75">{s.name ?? "—"}</td>
                  <td className="py-1 text-[#172C42]/60">{s.email}</td>
                  <td className="py-1 text-[#172C42]/45">{s.source}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Edition                                                             */
/* ------------------------------------------------------------------ */

function EditionManager() {
  const edition = useQuery(api.dialogues.edition, {});
  const editions = useQuery(api.dialogues.editions, {}) ?? [];
  const save = useMutation(api.dialogues.adminSaveEdition);
  const seed = useMutation(api.dialogues.adminSeedEdition);
  const duplicate = useMutation(api.dialogues.adminDuplicateEdition);
  const [form, setForm] = useState({
    slug: edition?.slug ?? "2027",
    title: edition?.title ?? "Kenya Policy Dialogues 2027",
    theme: edition?.theme ?? EVENT.theme,
    dateLabel: edition?.dateLabel ?? "To be confirmed",
    venue: edition?.venue ?? "",
    capacity: edition?.capacity ?? 0,
    registrationOpen: edition?.registrationOpen ?? true,
    programmePublished: edition?.programmePublished ?? false,
    published: edition?.published ?? true,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="kpd-display text-xl font-semibold text-[#172C42]">Edition and access</h1>
        <p className="mt-1 text-[12px] text-[#172C42]/55">Event-level settings, starter content and edition duplication.</p>
      </div>

      <div className="border border-[#172C42]/12 bg-white p-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Edition title">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inp} />
          </Field>
          <Field label="Slug">
            <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className={inp} />
          </Field>
          <Field label="Date label (public)">
            <input value={form.dateLabel} onChange={(e) => setForm({ ...form, dateLabel: e.target.value })} className={inp} placeholder="To be confirmed" />
          </Field>
          <Field label="Venue (public)">
            <input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} className={inp} placeholder="Leave blank until confirmed" />
          </Field>
          <Field label="Capacity (0 = no limit)">
            <input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })} className={inp} />
          </Field>
          <Field label="Theme">
            <input value={form.theme} onChange={(e) => setForm({ ...form, theme: e.target.value })} className={inp} />
          </Field>
        </div>
        <div className="mt-3 flex flex-wrap gap-4">
          {([
            ["registrationOpen", "Registration open"],
            ["programmePublished", "Programme published"],
            ["published", "Edition public"],
          ] as const).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-[12px] text-[#172C42]/70">
              <input
                type="checkbox"
                checked={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                className="accent-[#1A8F52]"
              />
              {label}
            </label>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={async () => {
              try {
                await save({
                  id: edition?._id,
                  slug: form.slug,
                  title: form.title,
                  editionLabel: edition?.editionLabel ?? "Inaugural edition",
                  theme: form.theme,
                  tagline: edition?.tagline ?? EVENT.tagline,
                  summary: edition?.summary ?? EVENT.summary,
                  status: edition?.status ?? "proposed",
                  dateLabel: form.dateLabel,
                  venue: form.venue || undefined,
                  city: EVENT.city,
                  country: EVENT.country,
                  format: edition?.format ?? EVENT.format,
                  registrationOpen: form.registrationOpen,
                  registrationStatusLabel: form.registrationOpen ? "Registering interest" : "Registration closed",
                  capacity: form.capacity || undefined,
                  waitlistEnabled: true,
                  programmePublished: form.programmePublished,
                  programmeNote: edition?.programmeNote ?? "The programme is provisional until published.",
                  published: form.published,
                });
                toast.success("Edition settings saved.");
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Could not save.");
              }
            }}
            className="inline-flex items-center gap-1.5 bg-[#172C42] px-4 py-2 text-[11.5px] font-semibold text-[#FAF6F0]"
          >
            <Save className="size-3.5" /> Save edition
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                const r = await seed({});
                toast.success(`Starter content loaded: ${r.themes} tracks, ${r.sessions} sessions.`);
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Could not load starter content.");
              }
            }}
            className="inline-flex items-center gap-1.5 border border-[#172C42]/20 px-4 py-2 text-[11.5px] font-semibold"
          >
            <RefreshCw className="size-3.5" /> Load 2027 starter content
          </button>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-[#172C42]/45">
          Starter content adds the six tracks, seven proposed sessions and package framework. Sessions and packages
          arrive unpublished, so nothing is announced until you publish it.
        </p>
      </div>

      <div className="border border-[#172C42]/12 bg-white p-4">
        <h2 className="kpd-display text-[13px] font-semibold text-[#172C42]">Editions</h2>
        <ul className="mt-2 space-y-1.5">
          {editions.map((e) => (
            <li key={e._id} className="flex items-center justify-between border-b border-[#172C42]/8 pb-1.5 text-[12px]">
              <span className="text-[#172C42]/75">
                {e.title} · <span className="text-[#172C42]/45">{e.slug}</span>
              </span>
              <span className="text-[10px] tracking-wide text-[#172C42]/40 uppercase">{e.status}</span>
            </li>
          ))}
          {editions.length === 0 && <li className="text-[12px] text-[#172C42]/45">No published editions.</li>}
        </ul>
        {editions[0] && (
          <button
            type="button"
            onClick={async () => {
              const nextYear = String(Number(editions[0].slug) + 1 || new Date().getFullYear() + 1);
              try {
                await duplicate({
                  sourceSlug: editions[0].slug,
                  newSlug: nextYear,
                  title: `Kenya Policy Dialogues ${nextYear}`,
                  theme: "Theme to be confirmed",
                  editionLabel: "Next edition",
                });
                toast.success(`Edition ${nextYear} draft created. Participant records were not copied.`);
              } catch (error) {
                toast.error(error instanceof Error ? error.message : "Could not duplicate the edition.");
              }
            }}
            className="mt-3 inline-flex items-center gap-1.5 border border-[#172C42]/20 px-3 py-1.5 text-[10.5px] font-semibold uppercase"
          >
            <Plus className="size-3" /> Duplicate structure for next edition
          </button>
        )}
      </div>

      <div className="border border-[#172C42]/12 bg-white p-4">
        <h2 className="kpd-display text-[13px] font-semibold text-[#172C42]">Roles</h2>
        <p className="mt-1 text-[11.5px] leading-relaxed text-[#172C42]/60">
          Access is enforced on the server for every operations query and mutation. Account roles are managed in the
          institutional user records. Event operations map as follows:
        </p>
        <ul className="mt-2 space-y-1 text-[11.5px] text-[#172C42]/65">
          <li><strong>Super / executive administrator</strong> — full access including edition settings.</li>
          <li><strong>Events administrator</strong> — registrations, programme, speakers, communications.</li>
          <li><strong>Partnerships administrator</strong> — partnership register, enquiries, media.</li>
          <li><strong>Editor</strong> — articles, resources, media.</li>
          <li><strong>Viewer</strong> — overview figures only.</li>
        </ul>
      </div>
    </div>
  );
}

/* Keeps the unused import warning away for the memo helper in this module. */
void useMemo;
