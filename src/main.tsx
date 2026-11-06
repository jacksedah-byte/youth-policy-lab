import '@vly-ai/integrations';
import { Toaster } from "@/components/ui/sonner";
import { RequireAuth } from "@/components/RequireAuth";
import { VlyToolbar } from "../vly-toolbar-readonly.tsx";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import React, { StrictMode, useEffect, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes, useLocation } from "react-router";
import { useAssetsApplier, useThemeApplier } from "@/lib/cms";
import { useRouteMeta } from "@/lib/use-route-meta";
import { LiveMonitor } from "@/components/LiveSignals";
import { GlobalSearch } from "@/components/GlobalSearch";
import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";
import "./index.css";

// Lazy load route components for better code splitting
const Landing = lazy(() => import("./pages/Landing.tsx"));
const AuthPage = lazy(() => import("./pages/Auth.tsx"));
const Dashboard = lazy(() => import("./pages/Dashboard.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const Observatory = lazy(() => import("./pages/Observatory.tsx"));
const CountryProfile = lazy(() => import("./pages/CountryProfile.tsx"));
const PolicyTracker = lazy(() => import("./pages/PolicyTracker.tsx"));
const Radar = lazy(() => import("./pages/Radar.tsx"));
const Cms = lazy(() => import("./pages/Cms.tsx"));
const YouthParticipation = lazy(() => import("./pages/YouthParticipation.tsx"));
const RegionalComparisons = lazy(() => import("./pages/RegionalComparisons.tsx"));
const Research = lazy(() => import("./pages/Research.tsx"));
const Projects = lazy(() => import("./pages/Projects.tsx"));
const About = lazy(() => import("./pages/About.tsx"));
const Indicators = lazy(() => import("./pages/Indicators.tsx"));
const Documents = lazy(() => import("./pages/Documents.tsx"));
const Timeline = lazy(() => import("./pages/Timeline.tsx"));
const Methodology = lazy(() => import("./pages/Methodology.tsx"));
const Glossary = lazy(() => import("./pages/Glossary.tsx"));
const DynamicPage = lazy(() => import("./pages/DynamicPage.tsx"));
const Briefing = lazy(() => import("./pages/Briefing.tsx"));

// Simple loading fallback for route transitions — on-brand, motion-backed.
function RouteLoading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper">
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="size-1.5 rounded-full bg-violet"
            animate={{ opacity: [0.25, 1, 0.25], y: [0, -4, 0] }}
            transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: EASE }}
          />
        ))}
      </div>
      <p className="num text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
        Loading the Lab
      </p>
    </div>
  );
}

/** Applies CMS theme overrides (accent colour, dark mode) app-wide. */
function ThemeBridge() {
  useThemeApplier();
  useAssetsApplier();
  useRouteMeta();
  return null;
}

/** Silent error boundary — if VlyToolbar crashes it renders nothing instead of
 *  crashing the whole app (e.g. hook errors in the browser runtime). */
class ToolbarErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: Error) {
    console.warn("[VlyToolbar] Caught error, toolbar disabled:", err.message);
  }
  render() {
    return this.state.hasError ? null : this.props.children;
  }
}

/** Hard guard so runtime errors never leave the preview as a blank page. */
class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string; stack: string }
> {
  state = { hasError: false, message: "", stack: "" };
  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error.message || "Unknown runtime error",
      stack: error.stack || "",
    };
  }
  componentDidCatch(err: Error) {
    console.error("[Preview] Root crash:", err);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
          <div className="max-w-lg text-center">
            <p className="text-sm font-semibold">Preview runtime error</p>
            <p className="mt-2 text-xs text-muted-foreground break-words">
              {this.state.message}
            </p>
            {this.state.stack && (
              <pre className="mt-3 text-left text-[10px] leading-4 text-muted-foreground/80 max-h-40 overflow-auto rounded border border-border/60 p-2">
                {this.state.stack}
              </pre>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string);



function RouteSyncer() {
  const location = useLocation();
  useEffect(() => {
    window.parent.postMessage(
      { type: "iframe-route-change", path: location.pathname },
      "*",
    );
  }, [location.pathname]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data?.type === "navigate") {
        if (event.data.direction === "back") window.history.back();
        if (event.data.direction === "forward") window.history.forward();
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return null;
}


createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RootErrorBoundary>
      <ToolbarErrorBoundary>
        <VlyToolbar />
      </ToolbarErrorBoundary>
      <ConvexAuthProvider client={convex}>
        <BrowserRouter>
          <ThemeBridge />
          <LiveMonitor />
          <GlobalSearch />
          <RouteSyncer />
          <Suspense fallback={<RouteLoading />}>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route
                path="/auth"
                element={<AuthPage redirectAfterAuth="/dashboard" />}
              />
              <Route
                path="/cms"
                element={
                  <RequireAuth
                    title="The content studio is private"
                    description="Sign in with an authorised Lab account to edit the site."
                  >
                    <Cms />
                  </RequireAuth>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <RequireAuth>
                    <Dashboard />
                  </RequireAuth>
                }
              />
              <Route
                path="/briefing"
                element={
                  <RequireAuth
                    title="The briefing builder is private"
                    description="Sign in to generate a briefing from your watchlist and notes."
                  >
                    <Briefing />
                  </RequireAuth>
                }
              />
              <Route path="/observatory" element={<Observatory />} />
              <Route path="/observatory/country/:countryId" element={<CountryProfile />} />
              <Route path="/policy-tracker" element={<PolicyTracker />} />
              <Route path="/radar" element={<Radar />} />
              <Route path="/youth-participation" element={<YouthParticipation />} />
              <Route path="/regional-comparisons" element={<RegionalComparisons />} />
              <Route path="/research" element={<Research />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/indicators" element={<Indicators />} />
              <Route path="/documents" element={<Documents />} />
              <Route path="/timeline" element={<Timeline />} />
              <Route path="/methodology" element={<Methodology />} />
              <Route path="/glossary" element={<Glossary />} />
              <Route path="/p/:slug" element={<DynamicPage />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
        <Toaster />
      </ConvexAuthProvider>
    </RootErrorBoundary>
  </StrictMode>,
);
