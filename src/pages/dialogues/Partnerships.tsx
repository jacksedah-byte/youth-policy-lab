import { useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Check, FileUp, Info } from "lucide-react";
import { toast } from "sonner";
import { KpdIntro, KpdSection, KpdShell, SectionHead, kpdButtonGhost, kpdButtonGreen, kpdInput, kpdLabel } from "@/components/dialogues/KpdShell";
import { Pill, useThemeContent } from "@/components/dialogues/KpdBits";
import { PARTNERSHIP_INTERESTS, PARTNER_CATEGORIES } from "@/lib/dialogues/content";
import { cn } from "@/lib/utils";

const VALUE = [
  ["Institutional visibility", "Recognition in the programme, event identity and partner register, subject to approval."],
  ["Programme participation", "Roundtable seats and, where the programme allows, platform roles — never editorial control."],
  ["Knowledge collaboration", "Co-published background papers and session evidence notes, subject to editorial review."],
  ["Convening access", "Direct engagement with the policymakers, researchers and practitioners in the room."],
  ["Documented outcomes", "Association with a published record of questions, recommendations and follow-up work."],
  ["Delegate allocation", "Invitations for institutional colleagues, scaled by partnership category."],
];

const SUPPORT_AREAS = [
  ["Intellectual", "Research collaboration, background papers, session design and peer review."],
  ["Institutional", "Co-convening a track, seconding expertise or hosting a working session."],
  ["Financial", "Contributions to convening costs, documentation and publication."],
  ["Operational", "Venue, accessibility, interpretation, production and media support."],
];

export default function DialoguesPartnerships() {
  const packages = useQuery(api.dialogues.packages, {}) ?? [];
  const partners = useQuery(api.dialogues.partners, {}) ?? [];

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="Partnerships and sponsorship"
        title="Support the argument, not the conclusion."
        lede="Kenya Policy Dialogues works with institutions that want a serious, documented national conversation. Partners contribute resources, expertise and reach. They do not acquire influence over findings, speakers or editorial decisions."
        meta={
          <div className="flex flex-wrap gap-2">
            <Pill tone="green">Partnership enquiries open</Pill>
            <Pill tone="sand">Editorial independence protected</Pill>
          </div>
        }
      />

      <KpdSection tone="paper">
        <SectionHead
          eyebrow="Why partner"
          title="What a partnership supports, and what it earns."
          lede="The dialogue is funded through institutional contributions, not ticketing. Every partnership is recorded, approved and disclosed."
        />
        <div className="mt-8 grid gap-px border border-[#172C42]/12 bg-[#172C42]/12 sm:grid-cols-2 lg:grid-cols-3">
          {VALUE.map(([title, body]) => (
            <div key={title} className="bg-white p-5">
              <p className="kpd-display text-[13px] font-semibold text-[#172C42]">{title}</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#172C42]/60">{body}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SUPPORT_AREAS.map(([title, body]) => (
            <div key={title} className="border-l-2 border-[#1A8F52] bg-[#FAF6F0] px-4 py-3">
              <p className="kpd-display text-[12px] font-semibold tracking-[0.08em] text-[#172C42] uppercase">{title}</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[#172C42]/60">{body}</p>
            </div>
          ))}
        </div>
      </KpdSection>

      <KpdSection tone="white">
        <SectionHead
          eyebrow="Partnership categories"
          title="Eight ways to be involved."
          lede="Categories describe the nature of the collaboration. Recognition and benefits are agreed in writing before any name or logo is published."
        />
        <div className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {PARTNER_CATEGORIES.map((c) => (
            <div key={c} className="flex items-center gap-2 border border-[#172C42]/12 px-3 py-3">
              <span className="size-1.5 bg-[#33CC7A]" aria-hidden />
              <span className="kpd-display text-[12px] font-medium text-[#172C42]/75">{c}</span>
            </div>
          ))}
        </div>
      </KpdSection>

      <KpdSection tone="sand">
        <SectionHead
          eyebrow="Sponsorship framework"
          title={packages.length > 0 ? "Configured packages." : "Packages are configured before publication."}
          lede={
            packages.length > 0
              ? "Benefits are indicative and confirmed in the partnership agreement. Speaking opportunities are subject to programme approval, not purchase."
              : "Package names, benefits and any contribution levels are set by the secretariat and published only when approved. No price or benefit below is implied."
          }
        />
        {packages.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((p) => (
              <div key={p._id} className="flex flex-col border border-[#172C42]/15 bg-[#FAF6F0] p-5">
                <div className="flex items-start justify-between">
                  <p className="kpd-display text-[15px] font-semibold text-[#172C42]">{p.name}</p>
                  <Pill tone={p.availability === "open" ? "green" : p.availability === "limited" ? "amber" : "neutral"}>
                    {p.availability}
                  </Pill>
                </div>
                {p.amountLabel && <p className="mt-2 text-[12px] text-[#172C42]/55">Contribution: {p.amountLabel}</p>}
                <ul className="mt-4 flex-1 space-y-2">
                  {p.benefits.map((b) => (
                    <li key={b} className="flex gap-2 text-[12.5px] leading-relaxed text-[#172C42]/70">
                      <Check className="mt-0.5 size-3.5 shrink-0 text-[#1A8F52]" /> {b}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 border-t border-[#172C42]/10 pt-3 text-[11.5px] text-[#172C42]/50">
                  {p.speaking ? "Platform role possible, subject to programme approval" : "No platform role included"}
                  {" · "}
                  {p.exhibition ? "Exhibition space available" : "No exhibition space"}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-8 flex gap-3 border border-dashed border-[#172C42]/25 bg-[#FAF6F0] p-5">
            <Info className="mt-0.5 size-4 shrink-0 text-[#1A8F52]" />
            <p className="text-[13px] leading-relaxed text-[#172C42]/65">
              The secretariat configures packages in the administration system. They appear here once approved and
              published. To discuss a bespoke arrangement, use the enquiry form below.
            </p>
          </div>
        )}

        <div className="mt-6 border border-[#172C42]/15 bg-white p-5">
          <p className="kpd-display text-[12px] font-semibold text-[#172C42]">Editorial safeguards</p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#172C42]/62">
            Sponsors do not receive control over research conclusions, speaker selection or editorial decisions.
            Speaking opportunities are never sold as guaranteed influence. Every published partner has an approved
            record in the partnership register.
          </p>
        </div>
      </KpdSection>

      {partners.length > 0 && (
        <KpdSection tone="paper">
          <SectionHead eyebrow="Approved partners" title="Institutions supporting the dialogue." />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {partners.map((p) => (
              <div key={p._id} className="flex h-24 flex-col items-center justify-center gap-1 border border-[#172C42]/12 bg-white p-4">
                {p.logoUrl ? (
                  <img src={p.logoUrl} alt={p.name} className="max-h-12 max-w-full object-contain" />
                ) : (
                  <span className="kpd-display text-center text-[12px] font-semibold text-[#172C42]/75">{p.name}</span>
                )}
                <span className="text-[10px] tracking-wide text-[#172C42]/40 uppercase">{p.category}</span>
              </div>
            ))}
          </div>
        </KpdSection>
      )}

      <PartnershipEnquiry />
    </KpdShell>
  );
}

function PartnershipEnquiry() {
  const themes = useThemeContent();
  const submit = useMutation(api.dialogues.submitPartnershipEnquiry);
  const uploadUrl = useMutation(api.dialogues.generateDocumentUploadUrl);

  const [form, setForm] = useState({
    organisation: "",
    contactName: "",
    email: "",
    phone: "",
    orgType: "",
    contribution: "",
    areas: "",
    message: "",
    consent: false,
  });
  const [interests, setInterests] = useState<string[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleInterest(value: string) {
    setInterests((prev) => (prev.includes(value) ? prev.filter((i) => i !== value) : [...prev, value]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.consent) {
      toast.error("Please confirm consent so the secretariat can respond.");
      return;
    }
    setSaving(true);
    try {
      let attachmentId: string | undefined;
      let attachmentName: string | undefined;
      if (file) {
        if (file.size > 8 * 1024 * 1024) throw new Error("Attachments must be 8 MB or smaller.");
        const target = await uploadUrl({});
        const res = await fetch(target, { method: "POST", headers: { "Content-Type": file.type }, body: file });
        if (!res.ok) throw new Error("The attachment did not upload. You can send it by email instead.");
        const { storageId } = (await res.json()) as { storageId: string };
        attachmentId = storageId;
        attachmentName = file.name;
      }
      await submit({
        ...form,
        interests: interests.length > 0 ? interests : ["Institutional partnership"],
        attachmentId: attachmentId as never,
        attachmentName,
      });
      setDone(true);
      toast.success("Enquiry received. The partnerships team will respond.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The enquiry could not be sent.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <KpdSection tone="white" id="enquiry">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <p className="kpd-eyebrow text-[#1A8F52]">Partnership enquiry</p>
          <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold text-[#172C42] sm:text-[2rem]">
            Start a conversation with the secretariat.
          </h2>
          <p className="mt-3 text-[13.5px] leading-relaxed text-[#172C42]/65">
            Tell us what your institution is interested in supporting and what you hope the collaboration achieves.
            Enquiries are reviewed by the partnerships team and acknowledged by email.
          </p>
          <div className="mt-6 space-y-2 border-t border-[#172C42]/10 pt-4 text-[12.5px] text-[#172C42]/60">
            <p>
              Related tracks:{" "}
              <Link to="/dialogues/themes" className="font-semibold text-[#1A8F52]">
                {themes.length} thematic tracks
              </Link>
            </p>
            <p>
              Media enquiries:{" "}
              <Link to="/dialogues/media" className="font-semibold text-[#1A8F52]">
                media accreditation
              </Link>
            </p>
          </div>
        </div>

        {done ? (
          <div className="border border-[#1A8F52]/30 bg-[#33CC7A]/8 p-8">
            <Check className="size-6 text-[#1A8F52]" />
            <p className="kpd-display mt-3 text-lg font-semibold text-[#172C42]">Enquiry received.</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#172C42]/70">
              The partnerships team will review your enquiry and respond to the email address you provided. No partner
              name or logo is published before an agreement is approved.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/dialogues/programme" className={kpdButtonGhost}>
                Explore the programme
              </Link>
              <button type="button" onClick={() => setDone(false)} className={kpdButtonGreen}>
                Send another enquiry
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="border border-[#172C42]/12 bg-[#FAF6F0] p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={kpdLabel} htmlFor="p-org">Organisation *</label>
                <input id="p-org" required value={form.organisation} onChange={(e) => update("organisation", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
              </div>
              <div>
                <label className={kpdLabel} htmlFor="p-contact">Contact person *</label>
                <input id="p-contact" required value={form.contactName} onChange={(e) => update("contactName", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
              </div>
              <div>
                <label className={kpdLabel} htmlFor="p-email">Email *</label>
                <input id="p-email" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
              </div>
              <div>
                <label className={kpdLabel} htmlFor="p-phone">Telephone *</label>
                <input id="p-phone" required value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+254…" className={cn(kpdInput, "mt-1.5")} />
              </div>
              <div>
                <label className={kpdLabel} htmlFor="p-type">Organisation category *</label>
                <select id="p-type" required value={form.orgType} onChange={(e) => update("orgType", e.target.value)} className={cn(kpdInput, "mt-1.5")}>
                  <option value="">Select…</option>
                  {["Government institution", "Research institution", "University", "Development partner", "Private sector", "Civil society", "Media", "Other"].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={kpdLabel} htmlFor="p-contrib">Proposed contribution</label>
                <input id="p-contrib" value={form.contribution} onChange={(e) => update("contribution", e.target.value)} placeholder="Optional" className={cn(kpdInput, "mt-1.5")} />
              </div>
            </div>

            <fieldset className="mt-4">
              <legend className={kpdLabel}>Partnership interest</legend>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PARTNERSHIP_INTERESTS.map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => toggleInterest(i)}
                    aria-pressed={interests.includes(i)}
                    className={cn(
                      "border px-2.5 py-1.5 text-[11.5px] transition-colors",
                      interests.includes(i)
                        ? "border-[#1A8F52] bg-[#1A8F52] text-white"
                        : "border-[#172C42]/15 bg-white text-[#172C42]/65 hover:border-[#1A8F52]/50",
                    )}
                  >
                    {i}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-4">
              <label className={kpdLabel} htmlFor="p-areas">Areas of collaboration *</label>
              <textarea id="p-areas" required rows={2} value={form.areas} onChange={(e) => update("areas", e.target.value)} className={cn(kpdInput, "mt-1.5")} placeholder="Tracks or activities your institution would support" />
            </div>
            <div className="mt-4">
              <label className={kpdLabel} htmlFor="p-message">Message *</label>
              <textarea id="p-message" required rows={4} value={form.message} onChange={(e) => update("message", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
            </div>

            <div className="mt-4">
              <label className={kpdLabel} htmlFor="p-file">Supporting document (optional)</label>
              <label htmlFor="p-file" className="mt-1.5 flex cursor-pointer items-center gap-2 border border-dashed border-[#172C42]/25 bg-white px-3 py-3 text-[12.5px] text-[#172C42]/60">
                <FileUp className="size-4" /> {file ? file.name : "Attach a brief or proposal (PDF, DOCX · max 8 MB)"}
              </label>
              <input id="p-file" type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            </div>

            <label className="mt-4 flex items-start gap-2.5 text-[12px] text-[#172C42]/65">
              <input type="checkbox" checked={form.consent} onChange={(e) => update("consent", e.target.checked)} className="mt-0.5 accent-[#1A8F52]" />
              I consent to the secretariat storing these details to respond to this enquiry, as described in the privacy notice. *
            </label>

            <button type="submit" disabled={saving} className={`${kpdButtonGreen} mt-5`}>
              {saving ? "Sending…" : "Submit partnership enquiry"} <ArrowRight className="size-4" />
            </button>
          </form>
        )}
      </div>
    </KpdSection>
  );
}
