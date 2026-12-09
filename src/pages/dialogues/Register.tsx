import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useAction, useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { ArrowRight, Check, Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { KpdIntro, KpdSection, KpdShell, kpdButtonGhost, kpdButtonGreen, kpdInput, kpdLabel } from "@/components/dialogues/KpdShell";
import { Pill, useEditionView, useThemeContent } from "@/components/dialogues/KpdBits";
import { PARTICIPANT_CATEGORIES } from "@/lib/dialogues/content";
import { cn } from "@/lib/utils";

const DIAL_CODES = ["+254", "+255", "+256", "+250", "+257", "+211", "+251", "+27", "+44", "+1", "+234", "+233", "+49", "+33", "+91", "+86", "+971"];

const REFERRALS = [
  "Institutional invitation",
  "Colleague or word of mouth",
  "The Kenya Policy & Governance Lab website",
  "Social media",
  "News or media coverage",
  "University or research network",
  "Other",
];

interface Success {
  reference: string;
  status: string;
  name: string;
}

export default function DialoguesRegister() {
  const { registrationOpen, dateLabel, venueLabel, registrationLabel } = useEditionView();
  const categories = PARTICIPANT_CATEGORIES;
  const themes = useThemeContent();
  const register = useMutation(api.dialogues.register);
  const sendEmail = useAction(api.dialoguesEmail.sendRegistrationEmail);

  const [form, setForm] = useState({
    name: "",
    email: "",
    dialCode: "+254",
    phone: "",
    organisation: "",
    jobTitle: "",
    country: "Kenya",
    county: "",
    category: categories[0],
    accessibility: "",
    dietary: "",
    referral: "",
    consent: false,
    updatesConsent: false,
  });
  const [interests, setInterests] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleInterest(value: string) {
    setInterests((prev) => (prev.includes(value) ? prev.filter((i) => i !== value) : [...prev, value]));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.consent) {
      toast.error("Please accept the privacy notice to register.");
      return;
    }
    setSaving(true);
    try {
      const result = await register({
        name: form.name,
        email: form.email,
        phone: `${form.dialCode} ${form.phone}`.trim(),
        organisation: form.organisation,
        jobTitle: form.jobTitle,
        country: form.country,
        county: form.county || undefined,
        category: form.category,
        interests,
        accessibility: form.accessibility || undefined,
        dietary: form.dietary || undefined,
        referral: form.referral || undefined,
        consent: form.consent,
        updatesConsent: form.updatesConsent,
      });
      setSuccess(result);
      toast.success(`Registration received. Reference ${result.reference}.`);
      void sendEmail({ reference: result.reference }).catch(() => undefined);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "The registration could not be submitted.");
    } finally {
      setSaving(false);
    }
  }

  if (success) {
    return (
      <KpdShell>
        <KpdIntro
          eyebrow="Registration received"
          title={success.status === "waitlisted" ? "You are on the waitlist." : "Your interest is registered."}
          lede="Keep the reference below. You can check your status at any time without creating an account."
        />
        <KpdSection tone="paper">
          <div className="mx-auto max-w-2xl">
            <div className="border border-[#1A8F52]/30 bg-white p-7">
              <Pill tone="green">{success.status === "waitlisted" ? "Waitlisted" : "Received"}</Pill>
              <p className="kpd-display mt-4 text-lg font-semibold text-[#172C42]">Thank you, {success.name}.</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-[#172C42]/70">
                The secretariat reviews registrations and sends confirmation to the email address you provided. A
                confirmation message is issued automatically; delivery depends on the email service being configured.
              </p>
              <div className="mt-5 border border-[#172C42]/15 bg-[#FAF6F0] p-4">
                <p className="kpd-eyebrow text-[#172C42]/45">Registration reference</p>
                <p className="kpd-display mt-1 text-2xl tracking-[0.08em] text-[#172C42]">{success.reference}</p>
                <dl className="mt-3 grid gap-1 text-[12px] text-[#172C42]/60">
                  <div className="flex gap-2">
                    <dt className="w-24 shrink-0">Date</dt>
                    <dd>{dateLabel}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-24 shrink-0">Venue</dt>
                    <dd>{venueLabel}</dd>
                  </div>
                </dl>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to={`/dialogues/registration/${success.reference}`} className={kpdButtonGreen}>
                  View registration <ArrowRight className="size-4" />
                </Link>
                <Link to="/dialogues/programme" className={kpdButtonGhost}>
                  Explore the programme
                </Link>
              </div>
            </div>
            <p className="mt-4 text-[11.5px] leading-relaxed text-[#172C42]/45">
              Submitting this form does not guarantee a place. The secretariat may contact you for clarification. Your
              details are handled under the{" "}
              <Link to="/dialogues/legal/privacy" className="underline underline-offset-2">
                privacy notice
              </Link>
              .
            </p>
          </div>
        </KpdSection>
      </KpdShell>
    );
  }

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="Register interest"
        title="Take part in the inaugural dialogue."
        lede="Registration is reviewed by the secretariat. Complete the form to receive a reference and a status you can check at any time."
        meta={
          <div className="flex flex-wrap gap-2">
            <Pill tone={registrationOpen ? "green" : "amber"}>{registrationLabel}</Pill>
            <Pill tone="sand">{dateLabel}</Pill>
          </div>
        }
      />

      {!registrationOpen && (
        <div className="border-b border-[#b07d1f]/25 bg-[#f6e7c8]">
          <div className="mx-auto max-w-[1240px] px-4 py-3 text-[12.5px] text-[#7d5713] sm:px-6 lg:px-8">
            Registration is currently closed. You can still join the updates list and the secretariat will announce
            when places open.
          </div>
        </div>
      )}

      <KpdSection tone="paper">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <form onSubmit={handleSubmit} className="border border-[#172C42]/12 bg-white p-6 sm:p-8">
            <p className="kpd-eyebrow text-[#1A8F52]">Participant details</p>
            <h2 className="kpd-display mt-2 text-xl font-semibold text-[#172C42]">Registration form</h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={kpdLabel} htmlFor="r-name">Full name *</label>
                <input id="r-name" required value={form.name} onChange={(e) => update("name", e.target.value)} className={cn(kpdInput, "mt-1.5")} autoComplete="name" />
              </div>
              <div>
                <label className={kpdLabel} htmlFor="r-email">Professional email *</label>
                <input id="r-email" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} className={cn(kpdInput, "mt-1.5")} autoComplete="email" />
              </div>
              <div>
                <label className={kpdLabel} htmlFor="r-phone">Telephone *</label>
                <div className="mt-1.5 flex">
                  <select
                    value={form.dialCode}
                    onChange={(e) => update("dialCode", e.target.value)}
                    className="w-24 border border-r-0 border-[#172C42]/18 bg-[#FAF6F0] px-2 text-[13px] outline-none focus:border-[#1A8F52]"
                    aria-label="Country dialling code"
                  >
                    {DIAL_CODES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    id="r-phone"
                    required
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    className={kpdInput}
                    placeholder="7XX XXX XXX"
                    autoComplete="tel-national"
                  />
                </div>
              </div>
              <div>
                <label className={kpdLabel} htmlFor="r-org">Organisation or institution *</label>
                <input id="r-org" required value={form.organisation} onChange={(e) => update("organisation", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
              </div>
              <div>
                <label className={kpdLabel} htmlFor="r-job">Job title or role *</label>
                <input id="r-job" required value={form.jobTitle} onChange={(e) => update("jobTitle", e.target.value)} className={cn(kpdInput, "mt-1.5")} />
              </div>
              <div>
                <label className={kpdLabel} htmlFor="r-country">Country *</label>
                <input id="r-country" required value={form.country} onChange={(e) => update("country", e.target.value)} className={cn(kpdInput, "mt-1.5")} list="country-list" />
                <datalist id="country-list">
                  {["Kenya", "Uganda", "Tanzania", "Rwanda", "Ethiopia", "South Africa", "Nigeria", "Ghana", "United Kingdom", "United States", "Germany", "India"].map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className={kpdLabel} htmlFor="r-county">County (Kenya)</label>
                <input id="r-county" value={form.county} onChange={(e) => update("county", e.target.value)} className={cn(kpdInput, "mt-1.5")} placeholder="Optional" />
              </div>
              <div>
                <label className={kpdLabel} htmlFor="r-cat">Participant category *</label>
                <select id="r-cat" value={form.category} onChange={(e) => update("category", e.target.value)} className={cn(kpdInput, "mt-1.5")}>
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <fieldset className="mt-6">
              <legend className={kpdLabel}>Areas of policy interest</legend>
              <p className="mt-1 text-[11.5px] text-[#172C42]/45">Optional. Select the tracks you would prioritise.</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {themes.map((t) => (
                  <button
                    key={t.slug}
                    type="button"
                    onClick={() => toggleInterest(t.shortTitle)}
                    aria-pressed={interests.includes(t.shortTitle)}
                    className={cn(
                      "border px-2.5 py-1.5 text-[11.5px] transition-colors",
                      interests.includes(t.shortTitle)
                        ? "border-[#1A8F52] bg-[#1A8F52] text-white"
                        : "border-[#172C42]/15 bg-[#FAF6F0] text-[#172C42]/65 hover:border-[#1A8F52]/50",
                    )}
                  >
                    {t.shortTitle}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label className={kpdLabel} htmlFor="r-access">Accessibility or participation requirements</label>
                <textarea id="r-access" rows={2} value={form.accessibility} onChange={(e) => update("accessibility", e.target.value)} className={cn(kpdInput, "mt-1.5")} placeholder="Optional" />
              </div>
              <div>
                <label className={kpdLabel} htmlFor="r-diet">Dietary requirements</label>
                <textarea id="r-diet" rows={2} value={form.dietary} onChange={(e) => update("dietary", e.target.value)} className={cn(kpdInput, "mt-1.5")} placeholder="Optional, if catering is provided" />
              </div>
            </div>

            <div className="mt-4">
              <label className={kpdLabel} htmlFor="r-referral">How did you hear about the dialogue?</label>
              <select id="r-referral" value={form.referral} onChange={(e) => update("referral", e.target.value)} className={cn(kpdInput, "mt-1.5")}>
                <option value="">Prefer not to say</option>
                {REFERRALS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>

            <div className="mt-6 space-y-3 border-t border-[#172C42]/10 pt-5">
              <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#172C42]/70">
                <input type="checkbox" checked={form.consent} onChange={(e) => update("consent", e.target.checked)} className="mt-0.5 accent-[#1A8F52]" />
                <span>
                  I consent to the Kenya Policy &amp; Governance Lab storing and processing these details to manage my
                  registration, as described in the{" "}
                  <Link to="/dialogues/legal/privacy" className="font-semibold text-[#1A8F52] underline underline-offset-2">
                    privacy notice
                  </Link>
                  . *
                </span>
              </label>
              <label className="flex items-start gap-2.5 text-[12px] leading-relaxed text-[#172C42]/70">
                <input type="checkbox" checked={form.updatesConsent} onChange={(e) => update("updatesConsent", e.target.checked)} className="mt-0.5 accent-[#1A8F52]" />
                I would also like to receive future institutional updates from the Lab. This is separate from my
                registration and I can unsubscribe at any time.
              </label>
            </div>

            <button type="submit" disabled={saving || !registrationOpen} className={`${kpdButtonGreen} mt-6`}>
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" /> Submitting…
                </>
              ) : (
                <>
                  Submit registration <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>

          <aside className="space-y-4">
            <div className="border border-[#172C42]/12 bg-[#EFE7DC] p-5">
              <p className="kpd-eyebrow text-[#6b5a3e]">What happens next</p>
              <ol className="mt-3 space-y-2.5 text-[12.5px] leading-relaxed text-[#6b5a3e]">
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0" /> You receive a reference immediately.
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0" /> The secretariat reviews the registration.
                </li>
                <li className="flex gap-2">
                  <Check className="mt-0.5 size-3.5 shrink-0" /> Confirmed details follow once arrangements are approved.
                </li>
              </ol>
            </div>
            <div className="border border-[#172C42]/12 bg-white p-5">
              <p className="kpd-eyebrow text-[#172C42]/45">Optional information</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#172C42]/60">
                Accessibility, dietary needs, county and interests are optional. You do not have to disclose sensitive
                information to register.
              </p>
            </div>
            <div className="border border-[#172C42]/12 bg-white p-5">
              <p className="kpd-eyebrow text-[#172C42]/45">Privacy</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[#172C42]/60">
                Participant data is not published or shared with third parties. Contact details are used for event
                administration.
              </p>
              <Link to="/dialogues/legal/privacy" className="mt-2 inline-flex text-[11.5px] font-semibold text-[#1A8F52]">
                Read the privacy notice
              </Link>
            </div>
          </aside>
        </div>
      </KpdSection>

      <RegistrationLookup />
    </KpdShell>
  );
}

export function RegistrationLookup() {
  const [reference, setReference] = useState("");
  const navigate = useNavigate();
  return (
    <KpdSection tone="white" id="lookup">
      <div className="grid gap-6 md:grid-cols-[1fr_1fr] md:items-center">
        <div>
          <p className="kpd-eyebrow text-[#1A8F52]">Already registered?</p>
          <h2 className="kpd-display mt-2 text-xl font-semibold text-[#172C42] sm:text-2xl">Check your registration status.</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-[#172C42]/60">
            Enter the reference from your confirmation. No account is required.
          </p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (reference.trim()) navigate(`/dialogues/registration/${reference.trim().toUpperCase()}`);
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-[#172C42]/35" />
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="KPD-XXXXXX"
              className={cn(kpdInput, "pl-9 uppercase")}
              aria-label="Registration reference"
            />
          </div>
          <button type="submit" className={kpdButtonGreen}>
            Check
          </button>
        </form>
      </div>
    </KpdSection>
  );
}

export function RegistrationStatus() {
  const { reference = "" } = useParams();
  const navigate = useNavigate();
  const result = useQuery(api.dialogues.registrationByReference, reference ? { reference } : "skip");

  return (
    <KpdShell>
      <KpdIntro
        eyebrow="Registration status"
        title={reference.toUpperCase()}
        lede="This page shows the status of one registration. It does not display private notes or administrative records."
      />
      <KpdSection tone="paper">
        <div className="mx-auto max-w-2xl">
          {result === undefined ? (
            <p className="text-[13px] text-[#172C42]/50">Looking up registration…</p>
          ) : result === null ? (
            <div className="border border-[#172C42]/15 bg-white p-7">
              <p className="kpd-display text-lg font-semibold text-[#172C42]">No registration found for this reference.</p>
              <p className="mt-2 text-[13px] leading-relaxed text-[#172C42]/60">
                Check the reference in your confirmation message. If it still fails, contact registration support.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link to="/dialogues/register#lookup" className={kpdButtonGhost}>
                  Try another reference
                </Link>
                <Link to="/dialogues/contact" className={kpdButtonGreen}>
                  Contact support
                </Link>
              </div>
            </div>
          ) : (
            <div className="border border-[#172C42]/12 bg-white p-7">
              <Pill tone={result.status === "confirmed" ? "green" : result.status === "waitlisted" ? "amber" : "sand"}>{result.status}</Pill>
              <p className="kpd-display mt-4 text-lg font-semibold text-[#172C42]">{result.name}</p>
              <p className="text-[12.5px] text-[#172C42]/55">{result.organisation} · {result.category}</p>
              <dl className="mt-5 grid gap-2 border-t border-[#172C42]/10 pt-4 text-[12.5px] text-[#172C42]/65 sm:grid-cols-2">
                <div>
                  <dt className="kpd-eyebrow text-[#172C42]/40">Reference</dt>
                  <dd className="mt-0.5 font-semibold text-[#172C42]">{result.reference}</dd>
                </div>
                <div>
                  <dt className="kpd-eyebrow text-[#172C42]/40">Attendance</dt>
                  <dd className="mt-0.5">
                    {result.attendance === "checked_in"
                      ? `Checked in${result.checkedInAt ? ` · ${new Date(result.checkedInAt).toLocaleString("en-GB")}` : ""}`
                      : "Not checked in"}
                  </dd>
                </div>
                <div>
                  <dt className="kpd-eyebrow text-[#172C42]/40">Registered</dt>
                  <dd className="mt-0.5">{new Date(result.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</dd>
                </div>
                <div>
                  <dt className="kpd-eyebrow text-[#172C42]/40">Updates consent</dt>
                  <dd className="mt-0.5">{result.updatesConsent ? "Subscribed" : "Not subscribed"}</dd>
                </div>
              </dl>
              {result.interests.length > 0 && (
                <div className="mt-4">
                  <p className="kpd-eyebrow text-[#172C42]/40">Interests recorded</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {result.interests.map((i) => (
                      <Pill key={i}>{i}</Pill>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/dialogues/programme" className={kpdButtonGreen}>
                  View the programme
                </Link>
                <button type="button" onClick={() => navigate("/dialogues/register#lookup")} className={kpdButtonGhost}>
                  Look up another
                </button>
              </div>
              <p className="mt-4 text-[11.5px] leading-relaxed text-[#172C42]/45">
                To update or cancel this registration, contact registration support with your reference. Attendance is
                recorded by the secretariat at check-in.
              </p>
            </div>
          )}
        </div>
      </KpdSection>
    </KpdShell>
  );
}
