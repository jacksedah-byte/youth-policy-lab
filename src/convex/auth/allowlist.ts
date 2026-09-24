/**
 * Hardcoded sign-in allowlist.
 *
 * The login platform is private: only these accounts may request an OTP or
 * reach the CMS. The Convex emailOtp provider enforces this server-side (in
 * sendVerificationRequest, before any email leaves), and the admin CMS checks
 * it against the signed-in user's email as a second gate.
 */
export const ALLOWED_EMAILS = ["jack.sedah@gmail.com", "info@jacksedah.online"] as const;

const NORMALIZED = new Set(ALLOWED_EMAILS.map((e) => e.trim().toLowerCase()));

export function isEmailAllowed(email: string | null | undefined): boolean {
  if (!email) return false;
  return NORMALIZED.has(email.trim().toLowerCase());
}
