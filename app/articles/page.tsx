import type { Metadata } from "next";
import { CTA } from "@/components/cta";
import { ArticlesHeader, ArticlesListing } from "@/components/sections/articles-listing";

export const metadata: Metadata = {
  title: "Articles",
  description:
    "Field notes on autonomous AI pentesting, attack chains, OT safety, air-gapped assessments and compliance evidence.",
};

export default function ArticlesPage() {
  return (
    <>
      <ArticlesHeader />
      <ArticlesListing />
      <CTA
        eyebrow="Put the research to work"
        title="Scope Your First Test. No Card Required."
        body="Reading is free; so is the first pentest. Send us a target you own and we'll show you verified proof of what we find."
      />
    </>
  );
}
