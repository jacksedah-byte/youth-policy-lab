import { useState } from "react";
import { Link } from "react-router";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Check, Mail, MapPin } from "lucide-react";
import { toast } from "sonner";
import { KpdIntro, KpdSection, KpdShell, kpdButtonGreen, kpdInput, kpdLabel } from "@/components/dialogues/KpdShell";
import { useEditionView } from "@/components/dialogues/KpdBits";
import { ENQUIRY_TYPES, EVENT } from "@/lib/dialogues/content";
import { cn } from "@/lib/utils";

const ROUTING: Record<string, string> = {
  "General enquiries": "The secretariat answers questions about the platform, programme and participation.",
  "Registration support": "Help with a registration, a reference number or an attendance change.",
  "Speaker enquiries": "Invitations, contributor logistics and speaking requests.",
  "Partnership enquiries": "Institutional, knowledge and research partnerships.",
  "Sponsorship enquiries": "Package configuration, agreements and benefit fulfilment.",
  "Media enquiries": "Accreditation, interviews, assets and press access.",
  "Programme enquiries": "Session design, track questions and programme submissions.",
  "Institutional collaboration": "Longer-term collaboration with the Lab and the dialogue platform.",
};

export default function DialoguesContact() {
  const { dateLabel, venueLabel } = useEditionView();
  const submit = useMutation(api.dialogues.submitEnquiry);

  const [form, setForm] = useState({
    name: "",
    email: "",
    organisation: "",
    category: ENQUIRY_TYPES[0],
    subject: "",
    message: "",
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
      toast.error("Please confirm consent so the secretariat can reply.");
      return;
    }
    setSaving(true);
    try {
      await submit(form);
      setDone(true);
      toast.success("Message received. The secretariat will respond by email.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The message could not be sent.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="Contact"
        title="Speak to the secretariat."
        lede="Enquiries are routed by purpose so they reach the right team. Every message receives an acknowledgement to the email address provided."
      />

      <KpdSection tone="paper">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="kpd-eyebrow text-[#1A8F52]">Enquiry routing</p>
            <div className="mt-4 divide-y divide-[#172C42]/10 border-y border-[#172C42]/10">
              {ENQUIRY_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => update("category", t)}
                  className={cn(
                    "flex w-full items-start justify-between gap-4 py-3 text-left transition-colors",
                    form.category === t ? "text-[#1A8F52]" : "text-[#172C42]/75 hover:text-[#172C42]",
                  )}
                >
                  <div>
                    <p className="kpd-display text-[12.5px] font-semibold">{t}</p>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-[#172C42]/50">{ROUTING[t]}</p>
                  </div>
                  <ArrowRight className={cn("mt-0.5 size-3.5 shrink-0", form.category === t ? "opacity-100" : "opacity-25")} />
                </button>
              ))}
            </div>

            <div className="mt-6 space-y-3 text-[12.5px] text-[#172C42]/65">
              <p className="flex items-start gap-2">
                <Mail className="mt-0.5 size-4 shrink-0 text-[#1A8F52]" />
                <span>
                  Secretarial email:{" "}
                  <a href="mailto:dialogues@kpgl.org" className="font-semibold text-[#172C42] underline underline-offset-2">
                    dialogues@kpgl.org
                  </a>
                  <span className="block text-[11px] text-[#172C42]/40">
                    Published contact address for event enquiries. Confirm with the secretariat before publishing a different address.
                  </span>
                </span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#1A8F52]" />
                <span>
                  {EVENT.city}, {EVENT.country}
                  <span className="block text-[11px] text-[#172C42]/40">{venueLabel}</span>
                </span>
              </p>
            </div>
          </div>

          <div>
            {done ? (
              <div className="border border-[#1A8F52]/30 bg-[#33CC7A]/8 p-8">
                <Check className="size-6 text-[#1A8F52]" />
                <p className="kpd-display mt-3 text-lg font-semibold text-[#172C42]">Message received.</p>
                <p className="mt-2 text-[13.5px] leading-relaxed text-[#172C42]/70">
                  An acknowledgement has been logged for <strong>{form.email}</strong>. The secretariat will respond to
                  your {form.category.toLowerCase()} enquiry.
                </p>
                <button type="button" onClick={() => setDone(false)} className={`${kpdButtonGreen} mt-5`}>
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="border border-[#172C42]/12 bg-white p-6">
                <p className="kpd-eyebrow text-[#172C42]/45">Enquiry about</p>
                <p className="kpd-display mt-1 text-[14px] font-semibold text-[#172C42]">{form.category}</p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={kpdLabel} htmlFor="c-name">Full name *</label>
                    <input id="c-name" required value={form.name} onChange={(e) => update("name", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
                  </div>
                  <div>
                    <label className={kpdLabel} htmlFor="c-email">Email *</label>
                    <input id="c-email" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
                  </div>
                  <div>
                    <label className={kpdLabel} htmlFor="c-org">Organisation</label>
                    <input id="c-org" value={form.organisation} onChange={(e) => update("organisation", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
                  </div>
                  <div>
                    <label className={kpdLabel} htmlFor="c-cat">Category</label>
                    <select id="c-cat" value={form.category} onChange={(e) => update("category", e.target.value)} className={cn(kpdInput, "mt-1.5")}>
                      {ENQUIRY_TYPES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-4">
                  <label className={kpdLabel} htmlFor="c-subject">Subject *</label>
                  <input id="c-subject" required value={form.subject} onChange={(e) => update("subject", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
                </div>
                <div className="mt-4">
                  <label className={kpdLabel} htmlFor="c-message">Message *</label>
                  <textarea id="c-message" required rows={5} value={form.message} onChange={(e) => update("message", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
                </div>
                <label className="mt-4 flex items-start gap-2.5 text-[12px] text-[#172C42]/65">
                  <input type="checkbox" checked={form.consent} onChange={(e) => update("consent", e.target.checked)} className="mt-0.5 accent-[#1A8F52]" />
                  I consent to the secretariat storing these details to answer this enquiry, as described in the{" "}
                  <Link to="/dialogues/legal/privacy" className="underline underline-offset-2">
                    privacy notice
                  </Link>
                  . *
                </label>
                <button type="submit" disabled={saving} className={`${kpdButtonGreen} mt-5`}>
                  {saving ? "Sending…" : "Send message"} <ArrowRight className="size-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </KpdSection>

      <KpdSection tone="white">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="kpd-eyebrow text-[#172C42]/45">Event details</p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#172C42]/65">
              Date: {dateLabel}
              <br />
              Venue: {venueLabel}
              <br />
              {EVENT.city}, {EVENT.country}
            </p>
          </div>
          <div>
            <p className="kpd-eyebrow text-[#172C42]/45">Registration support</p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#172C42]/65">
              Keep your registration reference. You can check status without signing in.
            </p>
            <Link to="/dialogues/register#lookup" className="mt-2 inline-flex text-[11.5px] font-semibold text-[#1A8F52] uppercase">
              Check registration
            </Link>
          </div>
          <div>
            <p className="kpd-eyebrow text-[#172C42]/45">Media and partnership</p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#172C42]/65">
              Use the dedicated forms for faster routing.
            </p>
            <div className="mt-2 flex gap-4 text-[11.5px] font-semibold text-[#1A8F52] uppercase">
              <Link to="/dialogues/media">Media</Link>
              <Link to="/dialogues/partnerships#enquiry">Partnerships</Link>
            </div>
          </div>
        </div>
      </KpdSection>
    </KpdShell>
  );
}
