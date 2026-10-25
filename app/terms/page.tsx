import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Terms",
  description: "The terms that apply to use of the AI Strategy Solutions website.",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of service"
      updated="October 2025"
      sections={[
        {
          h: "Using this site",
          p: "This website is provided for information about our services. You may browse and share it freely; you may not scrape, republish or misrepresent its contents as your own.",
        },
        {
          h: "No warranty on content",
          p: "Figures, timelines and case studies on this site are indicative. They describe past or typical engagements and are not a guarantee of results for your business.",
        },
        {
          h: "Engagements",
          p: "Nothing on this site constitutes an offer or a contract. Work is governed exclusively by the statement of work and master services agreement signed by both parties.",
        },
        {
          h: "Intellectual property",
          p: "Site design, copy and marks belong to AI Strategy Solutions. Ownership of deliverables produced during an engagement is set out in your contract — by default, you own what we build for you.",
        },
        {
          h: "Liability",
          p: "To the extent permitted by law, we are not liable for indirect or consequential loss arising from use of this website.",
        },
        {
          h: "This is a template",
          p: "This page is placeholder wording provided with the site build. Have it reviewed by counsel before launch.",
        },
      ]}
    />
  );
}
