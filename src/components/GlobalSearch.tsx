import { Suspense, lazy, useEffect, useState } from "react";
import { SEARCH_EVENT } from "@/lib/search-events";

/** Loaded only once the palette is opened — keeps the data index out of the
 *  initial bundle. */
const SearchPalette = lazy(() => import("@/components/SearchPalette"));

/**
 * Global search launcher. Mounted once in main.tsx: listens for ⌘K / Ctrl+K
 * and the header's search button, then lazily mounts the palette.
 */
export function GlobalSearch() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const show = () => {
      setMounted(true);
      setOpen(true);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMounted(true);
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(SEARCH_EVENT, show);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(SEARCH_EVENT, show);
    };
  }, []);

  if (!mounted) return null;

  return (
    <Suspense fallback={null}>
      <SearchPalette open={open} onOpenChange={setOpen} />
    </Suspense>
  );
}
