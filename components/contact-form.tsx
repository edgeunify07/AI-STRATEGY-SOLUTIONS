"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());

    setStatus("sending");
    setErrors({});
    setMessage("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        setStatus("sent");
        form.reset();
        return;
      }

      const payload = await res.json().catch(() => ({}));
      if (payload.errors) {
        setErrors(payload.errors);
        setStatus("idle");
      } else {
        setStatus("error");
        setMessage(payload.error ?? "Something went wrong. Please email us directly.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please email hello@aistrategysolutions.com.");
    }
  }

  if (status === "sent") {
    return (
      <Card className="flex min-h-[420px] flex-col items-center justify-center p-10 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground">
          <Check className="size-5" />
        </span>
        <h2 className="mt-6 text-xl font-semibold">Thanks — that&apos;s with us.</h2>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          We read every message ourselves and typically reply within one business day.
        </p>
        <Button variant="outline" className="mt-7" onClick={() => setStatus("idle")}>
          Send another message
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-7 sm:p-9">
      <form onSubmit={onSubmit} noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" name="name" error={errors.name} required />
          <Field label="Email" name="email" type="email" error={errors.email} required />
        </div>
        <div className="mt-5">
          <Field label="Company (optional)" name="company" />
        </div>
        <div className="mt-5">
          <label htmlFor="message" className="text-xs uppercase tracking-wider text-muted-foreground">
            Message
          </label>
          <Textarea
            id="message"
            name="message"
            rows={6}
            required
            placeholder="What would you like to automate?"
            className="mt-2"
            aria-invalid={Boolean(errors.message)}
          />
          {errors.message && <p className="mt-1.5 text-xs text-primary">{errors.message}</p>}
        </div>

        <Button type="submit" size="lg" className="mt-7 w-full" disabled={status === "sending"}>
          {status === "sending" ? (
            <>
              <Loader2 className="animate-spin" /> Sending
            </>
          ) : (
            "Send message"
          )}
        </Button>

        {status === "error" && <p className="mt-3 text-center text-xs text-primary">{message}</p>}
        <p className="mt-3 text-center text-xs text-muted-foreground">
          Typical reply time: one business day.
        </p>
      </form>
    </Card>
  );
}

function Field({
  label,
  name,
  type = "text",
  error,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  error?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </label>
      <Input
        id={name}
        name={name}
        type={type}
        required={required}
        className="mt-2"
        aria-invalid={Boolean(error)}
      />
      {error && <p className="mt-1.5 text-xs text-primary">{error}</p>}
    </div>
  );
}
