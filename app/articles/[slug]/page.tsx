import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { CTA } from "@/components/cta";
import { Reveal } from "@/components/reveal";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Button } from "@/components/ui/button";
import { ARTICLES, getArticle } from "@/lib/articles";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return { title: article.title, description: article.excerpt };
}

function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const index = ARTICLES.findIndex((a) => a.slug === slug);
  const next = ARTICLES[(index + 1) % ARTICLES.length];

  return (
    <>
      <article className="relative overflow-hidden">
        <div className="rule-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute left-1/2 top-[-20%] h-[360px] w-[640px] -translate-x-1/2 rounded-full bg-[var(--glow)] blur-[130px]" />

        <div className="relative mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
          <Link
            href="/articles"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> All articles
          </Link>

          <Reveal className="mt-10">
            <Eyebrow>{article.tag}</Eyebrow>
            <h1 className="display mt-5 text-[2.2rem] leading-[1.12] sm:text-5xl">{article.title}</h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>
            <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-border py-4 font-mono text-[0.65rem] uppercase tracking-wider text-muted-foreground">
              <span>{article.author}</span>
              <span aria-hidden>·</span>
              <span>{formatDate(article.date)}</span>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" /> {article.readTime} min read
              </span>
            </p>
          </Reveal>

          <Reveal delay={0.08} className="mt-10 space-y-6">
            {article.body.map((paragraph, i) => (
              <p key={i} className="text-[1.05rem] leading-[1.85] text-foreground/85">
                {paragraph}
              </p>
            ))}
          </Reveal>

          <Reveal delay={0.1} className="mt-14 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/#start-pentest">
                Start my free pentest <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/services/security-testing">Security Testing service</Link>
            </Button>
          </Reveal>
        </div>
      </article>

      <section className="border-t border-border py-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Link
            href={`/articles/${next.slug}`}
            className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border p-6 transition-colors hover:border-primary/40"
          >
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Next article · {next.tag}</p>
              <p className="display mt-1 max-w-xl text-xl leading-snug">{next.title}</p>
            </div>
            <ArrowRight className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
          </Link>
        </div>
      </section>

      <CTA
        eyebrow="Free first test"
        title="Convinced? Scope It. No Card Required."
        body="Send us a target you own. We'll run the free assessment and show you verified proof of what we found."
      />
    </>
  );
}
