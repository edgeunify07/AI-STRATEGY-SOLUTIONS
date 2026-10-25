import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 text-center">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="display mt-4 text-5xl">That page moved on.</h1>
      <p className="mt-4 text-muted-foreground">
        The link may be out of date. Everything we do is one click away below.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Back home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/services">Browse services</Link>
        </Button>
      </div>
    </section>
  );
}
