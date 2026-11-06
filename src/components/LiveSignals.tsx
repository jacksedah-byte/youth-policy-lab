import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Radio } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { RECORD_BY_ID } from "@/lib/mapData";
import { SIGNAL_KIND_BY_KEY, type SignalKind } from "@/lib/radar";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * App-wide live monitor driver.
 *
 * Mounted once in main.tsx so the Policy Radar stream keeps advancing on every
 * route — not only while /radar is open. It back-fills the stream once if it is
 * empty, then emits a signal every 12s while the tab is visible. The server
 * throttles duplicates, so several open tabs never flood the feed.
 */
export function LiveMonitor() {
  const seed = useMutation(api.radar.seed);
  const pulse = useMutation(api.radar.pulse);
  const latest = useQuery(api.radar.list, { limit: 1 });
  const seededRef = useRef(false);

  useEffect(() => {
    if (latest !== undefined && latest.length === 0 && !seededRef.current) {
      seededRef.current = true;
      void seed().catch(() => {
        seededRef.current = false;
      });
    }
  }, [latest, seed]);

  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") void pulse().catch(() => null);
    };
    const id = window.setInterval(tick, 12_000);
    return () => window.clearInterval(id);
  }, [pulse]);

  return null;
}

function ago(at: number, now: number): string {
  const seconds = Math.max(0, Math.floor((now - at) / 1000));
  if (seconds < 20) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return `${seconds}s ago`;
  if (minutes === 1) return "1 min ago";
  return `${minutes} min ago`;
}

/**
 * Compact live ticker bound to the shared signal stream. New rows slide in as
 * the monitor emits them — a real subscription, not a polled snapshot.
 */
export function LiveSignalStrip({
  tone = "light",
  className,
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const rows = useQuery(api.radar.list, { limit: 3 });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 20_000);
    return () => window.clearInterval(id);
  }, []);

  const latest = rows?.[0];
  const country = latest
    ? (RECORD_BY_ID.get(latest.countryId)?.name ?? latest.countryId.toUpperCase())
    : "";
  const kind = latest
    ? (SIGNAL_KIND_BY_KEY.get(latest.kind as SignalKind)?.label ?? latest.kind)
    : "";

  const dark = tone === "dark";

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border px-3.5 py-2.5 backdrop-blur-sm",
        dark ? "border-white/10 bg-white/[0.04]" : "border-border bg-card",
        className,
      )}
    >
      <span className="flex shrink-0 items-center gap-2">
        <span className="relative flex size-1.5">
          <span
            className={cn(
              "absolute inline-flex h-full w-full animate-ping rounded-full opacity-70",
              dark ? "bg-violet-soft" : "bg-violet",
            )}
          />
          <span
            className={cn(
              "relative inline-flex size-1.5 rounded-full",
              dark ? "bg-violet-soft" : "bg-violet",
            )}
          />
        </span>
        <span
          className={cn(
            "num text-[10px] font-semibold tracking-[0.16em] uppercase",
            dark ? "text-violet-soft" : "text-violet",
          )}
        >
          Live
        </span>
      </span>

      <div className="min-w-0 flex-1 overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          {latest ? (
            <motion.div
              key={latest._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="min-w-0"
            >
              <p
                className={cn(
                  "truncate text-[13px] font-medium",
                  dark ? "text-paper" : "text-foreground",
                )}
              >
                {latest.title}
              </p>
              <p
                className={cn(
                  "num truncate text-[10.5px] tracking-wide",
                  dark ? "text-paper/50" : "text-muted-foreground",
                )}
              >
                {country} · {kind} · {ago(latest.at, now)}
              </p>
            </motion.div>
          ) : (
            <motion.p
              key="connecting"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={cn(
                "num text-[11px] tracking-[0.12em] uppercase",
                dark ? "text-paper/50" : "text-muted-foreground",
              )}
            >
              Connecting to the monitor…
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <Link
        to="/radar"
        className={cn(
          "group inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors",
          dark
            ? "text-violet-soft hover:bg-white/10 hover:text-paper"
            : "text-violet hover:bg-violet/10",
        )}
      >
        <Radio className="size-3.5" />
        <span className="hidden sm:inline">Open stream</span>
        <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}
