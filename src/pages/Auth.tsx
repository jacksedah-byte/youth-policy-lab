import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

import defaultLogoUrl from "@/assets/logo.svg";
import { useAuth } from "@/hooks/use-auth";
import { useSiteAssets, useSiteContent } from "@/lib/cms";
import { isEmailAllowed } from "@/convex/auth/allowlist";
import { EASE } from "@/lib/motion";
import { motion } from "framer-motion";
import { ArrowRight, Loader2, Lock, Mail, ShieldCheck } from "lucide-react";
import { Suspense, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

interface AuthProps {
  redirectAfterAuth?: string;
}

/** Resolves the CMS-configured logo URL against the bundled default mark. */

function AuthLogo() {
  const assets = useSiteAssets();
  const content = useSiteContent();
  const navigate = useNavigate();
  return (
    <div className="flex justify-center pt-6">
      <img
        src={assets.logoUrl || defaultLogoUrl}
        alt={content["brand.name"]}
        width={56}
        height={56}
        className="cursor-pointer rounded-lg"
        onClick={() => navigate("/")}
      />
    </div>
  );
}

function resolveRedirectAfterAuth(returnTo: string | null, fallback = "/dashboard") {
  if (returnTo?.startsWith("/") && !returnTo.startsWith("//")) {
    return returnTo;
  }
  return fallback;
}

function Auth({ redirectAfterAuth }: AuthProps = {}) {
  const { isLoading: authLoading, isAuthenticated, signIn } = useAuth();
  const navigate = useNavigate();
  const content = useSiteContent();
  const [searchParams] = useSearchParams();
  const redirect = resolveRedirectAfterAuth(
    searchParams.get("returnTo"),
    redirectAfterAuth,
  );
  const [step, setStep] = useState<"signIn" | { email: string }>("signIn");
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate(redirect);
    }
  }, [authLoading, isAuthenticated, navigate, redirect]);

  const handleEmailSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();

    // Client-side gate mirrors the server allowlist so users get instant,
    // honest feedback instead of a generic send failure.
    if (!isEmailAllowed(email)) {
      setError(
        "This platform is private. Only authorised Lab accounts can sign in.",
      );
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.set("email", email);
      await signIn("email-otp", formData);
      setStep({ email });
      setIsLoading(false);
    } catch (error) {
      console.error("Email sign-in error:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Failed to send verification code. Please try again.",
      );
      setIsLoading(false);
    }
  };

  const handleOtpSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const formData = new FormData(event.currentTarget);
      await signIn("email-otp", formData);
      navigate(redirect);
    } catch (error) {
      console.error("OTP verification error:", error);
      setError("The verification code you entered is incorrect.");
      setIsLoading(false);
      setOtp("");
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-charcoal text-paper">
      {/* Ambient depth */}
      <div className="hairline-grid absolute inset-0 opacity-[0.05]" aria-hidden />
      <motion.div
        aria-hidden
        animate={{ opacity: [0.25, 0.4, 0.25], scale: [1, 1.08, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-32 -left-24 size-[480px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in srgb, var(--violet) 55%, transparent), transparent)",
        }}
      />
      <motion.div
        aria-hidden
        animate={{ opacity: [0.18, 0.32, 0.18], scale: [1.06, 1, 1.06] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -right-32 -bottom-40 size-[520px] rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, color-mix(in srgb, var(--violet-soft) 45%, transparent), transparent)",
        }}
      />

      <div className="relative flex flex-1 items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="w-full max-w-[420px]"
        >
          <Card className="border-white/10 bg-[#141318]/95 pb-0 shadow-[0_40px_90px_-30px_rgba(11,11,14,0.9)] backdrop-blur">
            {step === "signIn" ? (
              <>
                <AuthLogo />
                <CardHeader className="text-center">
                  <p className="eyebrow flex items-center justify-center gap-1.5 text-violet-soft">
                    <Lock className="size-3" />
                    {content["auth.eyebrow"]}
                  </p>
                  <CardTitle className="text-xl text-paper">{content["auth.title"]}</CardTitle>
                  <CardDescription className="text-paper/60">
                    {content["auth.lede"]}
                  </CardDescription>
                </CardHeader>
                <form onSubmit={handleEmailSubmit}>
                  <CardContent>
                    <div className="relative flex items-center gap-2">
                      <div className="relative flex-1">
                        <Mail className="absolute top-3 left-3 h-4 w-4 text-paper/40" />
                        <Input
                          name="email"
                          placeholder="name@example.com"
                          type="email"
                          className="border-white/15 bg-white/5 pl-9 text-paper placeholder:text-paper/30 focus-visible:border-violet-soft/60"
                          disabled={isLoading}
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        size="icon"
                        disabled={isLoading}
                        className="bg-violet text-paper hover:bg-violet-soft"
                      >
                        {isLoading ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <ArrowRight className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {error && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3 flex items-start gap-1.5 text-sm text-red-400"
                      >
                        <ShieldCheck className="mt-0.5 size-3.5 shrink-0" />
                        {error}
                      </motion.p>
                    )}
                  </CardContent>
                </form>
              </>
            ) : (
              <>
                <CardHeader className="mt-4 text-center">
                  <CardTitle className="text-paper">Check your email</CardTitle>
                  <CardDescription className="text-paper/60">
                    We've sent a 6-digit code to {step.email}
                  </CardDescription>
                </CardHeader>
                <form onSubmit={handleOtpSubmit}>
                  <CardContent className="pb-4">
                    <input type="hidden" name="email" value={step.email} />
                    <input type="hidden" name="code" value={otp} />

                    <div className="flex justify-center">
                      <InputOTP
                        value={otp}
                        onChange={setOtp}
                        maxLength={6}
                        disabled={isLoading}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && otp.length === 6 && !isLoading) {
                            const form = (e.target as HTMLElement).closest("form");
                            if (form) form.requestSubmit();
                          }
                        }}
                      >
                        <InputOTPGroup>
                          {Array.from({ length: 6 }).map((_, index) => (
                            <InputOTPSlot key={index} index={index} />
                          ))}
                        </InputOTPGroup>
                      </InputOTP>
                    </div>
                    {error && (
                      <p className="mt-3 text-center text-sm text-red-400">{error}</p>
                    )}
                    <p className="mt-4 text-center text-sm text-paper/50">
                      Didn't receive a code?{" "}
                      <Button
                        variant="link"
                        className="h-auto p-0 text-violet-soft"
                        onClick={() => setStep("signIn")}
                      >
                        Try again
                      </Button>
                    </p>
                  </CardContent>
                  <CardFooter className="flex-col gap-2">
                    <Button
                      type="submit"
                      className="w-full bg-violet text-paper hover:bg-violet-soft"
                      disabled={isLoading || otp.length !== 6}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Verifying...
                        </>
                      ) : (
                        <>
                          Verify code
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setStep("signIn")}
                      disabled={isLoading}
                      className="w-full text-paper/70 hover:bg-white/5 hover:text-paper"
                    >
                      Use different email
                    </Button>
                  </CardFooter>
                </form>
              </>
            )}

            <div className="rounded-b-lg border-t border-white/10 bg-white/[0.03] px-6 py-4 text-center text-xs text-paper/40">
              Secured by{" "}
              <a
                href="https://freebuff.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline transition-colors hover:text-violet-soft"
              >
                freebuff.com
              </a>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default function AuthPage(props: AuthProps) {
  return (
    <Suspense>
      <Auth {...props} />
    </Suspense>
  );
}
