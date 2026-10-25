"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Clock, Check } from "lucide-react";

const DETAILS = [
  { icon: Mail, label: "Email", value: "hello@aistrategysolutions.com", href: "mailto:hello@aistrategysolutions.com" },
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

export default function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <section id="contact" className="relative overflow-hidden py-28">
      <div className="absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-cyan/12 blur-[160px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan">Contact</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Tell us the process <span className="text-gradient">that hurts</span>
            </h2>
            <p className="mt-5 leading-relaxed text-white/65">
              Send over the workflow you&apos;d most like to hand off. We&apos;ll come back with an
              honest read on whether AI is the right tool for it.
            </p>

            <ul className="mt-8 space-y-3">
              {PROMISES.map((p) => (
                <li key={p} className="flex items-start gap-3 text-sm text-white/70">
                  <Check size={16} className="mt-0.5 shrink-0 text-lime" />
                  {p}
                </li>
              ))}
            </ul>

            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {DETAILS.map((d) => (
                <div key={d.label} className="glass rounded-2xl p-4">
                  <d.icon size={18} className="text-violet" />
                  <p className="mt-3 text-[11px] uppercase tracking-wider text-white/45">{d.label}</p>
                  {d.href ? (
                    <a href={d.href} className="text-sm text-white/85 hover:text-cyan">
                      {d.value}
                    </a>
                  ) : (
                    <p className="text-sm text-white/85">{d.value}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <motion.form
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="glass rounded-3xl p-7 sm:p-9"
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name" name="name" required />
              <Field label="Email" name="email" type="email" required />
            </div>
            <div className="mt-5">
              <Field label="Company (optional)" name="company" />
            </div>
            <div className="mt-5">
              <label className="text-xs uppercase tracking-wider text-white/50" htmlFor="message">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                required
                placeholder="What would you like to automate?"
                className="mt-2 w-full resize-none rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-cyan"
              />
            </div>

            <button
              type="submit"
              className="mt-7 w-full rounded-full bg-gradient-to-r from-cyan to-violet py-3.5 text-sm font-semibold text-ink transition-transform hover:scale-[1.02]"
            >
              {sent ? "Thanks — we'll be in touch" : "Send message"}
            </button>
            <p className="mt-3 text-center text-xs text-white/40">
              Typical reply time: one business day.
            </p>
          </motion.form>
        </div>
      </div>
    </section>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="text-xs uppercase tracking-wider text-white/50" htmlFor={name}>
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        className="mt-2 w-full rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-cyan"
      />
    </div>
  );
}
