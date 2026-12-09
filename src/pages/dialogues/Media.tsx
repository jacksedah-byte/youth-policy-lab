import { useState } from "react";
import { Link } from "react-router";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Check, Download, Image as ImageIcon, Mail, Radio } from "lucide-react";
import { toast } from "sonner";
import { KpdIntro, KpdSection, KpdShell, SectionHead, kpdButtonGhost, kpdButtonGreen, kpdInput, kpdLabel } from "@/components/dialogues/KpdShell";
import { EmptyState, NewsletterPanel, Pill } from "@/components/dialogues/KpdBits";
import { EVENT, MEDIA_CATEGORIES } from "@/lib/dialogues/content";
import { cn } from "@/lib/utils";

export default function DialoguesMedia() {
  const submit = useMutation(api.dialogues.submitMediaApplication);
  const [form, setForm] = useState({
    name: "",
    outlet: "",
    position: "",
    email: "",
    phone: "",
    mediaCategory: MEDIA_CATEGORIES[0],
    requirements: "",
    credentialsName: "",
    consent: false,
  });
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.consent) {
      toast.error("Please confirm consent so we can process the application.");
      return;
    }
    setSaving(true);
    try {
      await submit(form);
      setDone(true);
      toast.success("Media accreditation application received.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The application could not be sent.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="Media centre"
        title="Covering the dialogue."
        lede="Accreditation, approved assets and press information for journalists and media organisations. Recordings and photographs are released only with consent."
        meta={
          <div className="flex flex-wrap gap-2">
            <Pill tone="green">Accreditation open</Pill>
            <Pill tone="sand">Assets pending approval</Pill>
          </div>
        }
      />

      <KpdSection tone="paper">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">Event overview</p>
            <h2 className="kpd-display mt-3 text-2xl leading-tight font-semibold text-[#172C42] sm:text-[1.9rem]">
              Kenya Policy Dialogues {EVENT.edition}
            </h2>
            <div className="mt-4 space-y-3 text-[13.5px] leading-relaxed text-[#172C42]/72">
              <p>
                An independent national policy convening organised by the {EVENT.organiser}. The inaugural edition
                examines the state of policy, governance and development in Kenya across six thematic tracks.
              </p>
              <p>
                Format: {EVENT.format}
              </p>
              <p>
                Location: {EVENT.city}, {EVENT.country}. Date and venue are to be confirmed.
              </p>
            </div>
            <p className="mt-4 border-l-2 border-[#b07d1f] pl-3 text-[12px] leading-relaxed text-[#172C42]/60">
              No official press release has been issued yet. This page will carry the approved release, quotes and
              statements once they are authorised.
            </p>
          </div>

          <div className="border border-[#172C42]/12 bg-white p-6">
            <p className="kpd-eyebrow text-[#172C42]/45">Media contact</p>
            <p className="mt-2 flex items-start gap-2 text-[13px] text-[#172C42]/75">
              <Mail className="mt-0.5 size-4 shrink-0 text-[#1A8F52]" />
              <span>
                <a href="mailto:media@kpgl.org" className="font-semibold underline underline-offset-2">
                  media@kpgl.org
                </a>
                <span className="block text-[11px] text-[#172C42]/40">
                  Event media desk address. Confirm with the secretariat before publishing.
                </span>
              </span>
            </p>
            <div className="mt-5 border-t border-[#172C42]/10 pt-4">
              <p className="kpd-eyebrow text-[#172C42]/45">Approved assets</p>
              <div className="mt-2 space-y-2">
                <a href="/dialogues/media-kit.txt" download className="flex items-center gap-2 text-[12.5px] font-semibold text-[#1A8F52]">
                  <Download className="size-3.5" /> Event media kit (text)
                </a>
                <span className="flex items-center gap-2 text-[12.5px] text-[#172C42]/40">
                  <ImageIcon className="size-3.5" /> Official logos and photographs — pending release
                </span>
                <span className="flex items-center gap-2 text-[12.5px] text-[#172C42]/40">
                  <Radio className="size-3.5" /> Recorded sessions — not yet available
                </span>
              </div>
            </div>
          </div>
        </div>
      </KpdSection>

      <KpdSection tone="white">
        <SectionHead
          eyebrow="Media accreditation"
          title="Apply for accreditation."
          lede="Applications are reviewed by the media team. Accreditation is personal and does not transfer. Supporting credentials can be attached or sent by email."
        />
        <div className="mt-7 grid gap-8 lg:grid-cols-[1fr_1fr]">
          {done ? (
            <div className="border border-[#1A8F52]/30 bg-[#33CC7A]/8 p-7">
              <Check className="size-6 text-[#1A8F52]" />
              <p className="kpd-display mt-3 text-lg font-semibold text-[#172C42]">Application received.</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#172C42]/70">
                The media team will review your credentials and respond to {form.email}. Approval is required before
                access is granted.
              </p>
              <button type="button" onClick={() => setDone(false)} className={`${kpdButtonGreen} mt-5`}>
                Submit another application
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="border border-[#172C42]/12 bg-[#FAF6F0] p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={kpdLabel} htmlFor="m-name">Name *</label>
                  <input id="m-name" required value={form.name} onChange={(e) => update("name", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
                </div>
                <div>
                  <label className={kpdLabel} htmlFor="m-outlet">Media organisation *</label>
                  <input id="m-outlet" required value={form.outlet} onChange={(e) => update("outlet", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
                </div>
                <div>
                  <label className={kpdLabel} htmlFor="m-pos">Position *</label>
                  <input id="m-pos" required value={form.position} onChange={(e) => update("position", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
                </div>
                <div>
                  <label className={kpdLabel} htmlFor="m-cat">Media category *</label>
                  <select id="m-cat" value={form.mediaCategory} onChange={(e) => update("mediaCategory", e.target.value)} className={cn(kpdInput, "mt-1.5")}>
                    {MEDIA_CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={kpdLabel} htmlFor="m-email">Professional email *</label>
                  <input id="m-email" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
                </div>
                <div>
                  <label className={kpdLabel} htmlFor="m-phone">Telephone *</label>
                  <input id="m-phone" required value={form.phone} onChange={(e) => update("phone", e.target.value)} className={cn(kpdInput, "mt-1.5")} placeholder="+254…" />
                </div>
              </div>
              <div className="mt-4">
                <label className={kpdLabel} htmlFor="m-creds">Supporting credentials</label>
                <input id="m-creds" value={form.credentialsName} onChange={(e) => update("credentialsName", e.target.value)} className={cn(kpdInput, "mt-1.5")} placeholder="Press card number, assignment letter reference" />
              </div>
              <div className="mt-4">
                <label className={kpdLabel} htmlFor="m-req">Accreditation requirements</label>
                <textarea id="m-req" rows={3} value={form.requirements} onChange={(e) => update("requirements", e.target.value)} className={cn(kpdInput, "mt-1.5")} placeholder="Interview requests, equipment, filing needs" />
              </div>
              <label className="mt-4 flex items-start gap-2.5 text-[12px] text-[#172C42]/65">
                <input type="checkbox" checked={form.consent} onChange={(e) => update("consent", e.target.checked)} className="mt-0.5 accent-[#1A8F52]" />
                I consent to the media team processing these details for accreditation. *
              </label>
              <button type="submit" disabled={saving} className={`${kpdButtonGreen} mt-5`}>
                {saving ? "Submitting…" : "Apply for accreditation"} <ArrowRight className="size-4" />
              </button>
            </form>
          )}

          <div>
            <p className="kpd-eyebrow text-[#172C42]/45">Media gallery</p>
            <div className="mt-3">
              <EmptyState
                title="No photographs or recordings are released yet."
                body="Images, video highlights and recorded sessions appear here only after the event and only with the consent of the people shown or recorded."
              />
            </div>
            <div className="mt-4 space-y-2 border border-[#172C42]/12 bg-white p-5 text-[12.5px] leading-relaxed text-[#172C42]/62">
              <p className="kpd-display text-[12px] font-semibold text-[#172C42]">Press coverage</p>
              <p>Coverage will be listed with outlet, date and a link to the original publication. The dialogue does not reproduce articles without permission.</p>
              <Link to="/dialogues/news" className="inline-flex text-[11.5px] font-semibold text-[#1A8F52] uppercase">
                Event announcements
              </Link>
            </div>
          </div>
        </div>
      </KpdSection>

      <KpdSection tone="sand">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">Media updates</p>
            <h2 className="kpd-display mt-2 text-2xl leading-tight font-semibold text-[#172C42]">Receive the release when it is approved.</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#172C42]/65">
              The media list receives the official release, accreditation decisions and asset availability notices.
            </p>
            <Link to="/dialogues/contact" className={`${kpdButtonGhost} mt-4`}>
              Media enquiries
            </Link>
          </div>
          <div className="border border-[#172C42]/12 bg-[#FAF6F0] p-6">
            <NewsletterPanel tone="light" />
          </div>
        </div>
      </KpdSection>
    </KpdShell>
  );
}
