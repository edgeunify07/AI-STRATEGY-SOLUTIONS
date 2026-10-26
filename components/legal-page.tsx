import { Badge } from "@/components/ui/badge";

export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: { h: string; p: string }[];
}) {
  return (
    <section className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-24">
      <Badge variant="outline">Last updated {updated}</Badge>
      <h1 className="display mt-5 text-[2.1rem] sm:text-5xl">{title}</h1>
      <div className="mt-12 space-y-10">
        {sections.map((s) => (
          <div key={s.h}>
            <h2 className="text-lg font-semibold">{s.h}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">{s.p}</p>
          </div>
        ))}
      </div>
      <p className="mt-14 text-sm text-muted-foreground">
        Questions about this page? Email{" "}
        <a href="mailto:hi@aistrategysolution.com" className="text-primary hover:underline">
          hi@aistrategysolution.com
        </a>
        .
      </p>
    </section>
  );
}
