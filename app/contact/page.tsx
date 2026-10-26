import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact-form";
import { Eyebrow } from "@/components/ui/eyebrow";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Tell us the process you'd most like to hand off. Free initial consultation, transparent pricing, ongoing support.",
};

const DETAILS = [
  { icon: Mail, label: "Email", value: "hi@aistrategysolution.com", href: "mailto:hi@aistrategysolution.com" },
  { icon: Phone, label: "Phone", value: "+1 (555) 123-4567", href: "tel:+15551234567" },
  { icon: MapPin, label: "Location", value: "San Francisco, CA" },
  { icon: Clock, label: "Hours", value: "Mon–Fri, 9am–6pm PST" },
];

const PROMISES = [
  "Free initial consultation",
  "Solutions built for your stack",
  "Transparent pricing, no hidden costs",
  "Ongoing support and maintenance",
];

export default function ContactPage() {
  return (
    <section className="relative overflow-hidden">
      <div className="rule-grid pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <Eyebrow>Talk to an Expert</Eyebrow>
          <h1 className="display mt-5 text-[2.1rem] sm:text-5xl">Your Process. An Honest Assessment.</h1>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            Send over the workflow you&apos;d most like to hand off. We&apos;ll come back with an
            honest read on whether AI is the right tool for it — usually within one business day.
          </p>

          <ul className="mt-8 space-y-2.5">
            {PROMISES.map((p) => (
              <li key={p} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <span className="h-1 w-1 rounded-full bg-primary" />
                {p}
              </li>
            ))}
          </ul>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {DETAILS.map((d) => (
              <div key={d.label} className="rounded-xl border border-border p-4">
                <d.icon className="size-4 text-primary" />
                <p className="mt-3 text-[11px] uppercase tracking-wider text-muted-foreground">
                  {d.label}
                </p>
                {d.href ? (
                  <a href={d.href} className="text-sm transition-colors hover:text-primary">
                    {d.value}
                  </a>
                ) : (
                  <p className="text-sm">{d.value}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        <ContactForm />
      </div>
    </section>
  );
}
