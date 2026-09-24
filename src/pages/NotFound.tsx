import { Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grain flex min-h-screen flex-col items-center justify-center bg-paper px-4 text-center">
      <p className="num text-[10px] tracking-[0.2em] text-violet uppercase">
        Observatory notice
      </p>
      <p className="mt-4 font-serif-display text-7xl leading-none text-forest">404</p>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        This page is not in the record. Like an unmapped country, it is reported as a
        gap rather than estimated.
      </p>
      <Button asChild className="mt-8 bg-forest text-paper hover:bg-forest-deep">
        <Link to="/">
          <ArrowLeft className="mr-1.5 size-4" />
          Back to the Lab
        </Link>
      </Button>
    </div>
  );
}
