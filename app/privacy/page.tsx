import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How AI Strategy Solutions collects, uses and protects your information.",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="October 2025"
      sections={[
        {
          h: "What we collect",
          p: "When you submit the contact form we receive the name, email address, company and message you provide. We also collect standard server logs, which include IP address and browser user agent, for security and reliability purposes.",
        },
        {
          h: "How we use it",
          p: "We use your details solely to respond to your enquiry and, if we begin working together, to administer that engagement. We do not sell personal information, and we do not use contact-form submissions for unrelated marketing.",
        },
        {
          h: "Client data in projects",
          p: "Data you share with us during an engagement is governed by the contract and data-processing terms we sign with you. We do not use client data to train general-purpose models without explicit written permission.",
        },
        {
          h: "Retention",
          p: "Enquiries are retained for up to 24 months, after which they are deleted. Project data is retained for the period agreed in your contract.",
        },
        {
          h: "Your rights",
          p: "You can ask us to access, correct or delete the personal information we hold about you at any time by emailing hello@aistrategysolutions.com. We respond to requests within 30 days.",
        },
        {
          h: "This is a template",
          p: "This page is placeholder wording provided with the site build. Have it reviewed by counsel and adjusted to your actual data practices and jurisdiction before launch.",
        },
      ]}
    />
  );
}
