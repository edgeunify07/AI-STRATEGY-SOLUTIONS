import type { WorkflowStep } from "@/components/three/WorkflowScene";

export type Service = {
  slug: string;
  /** card accent — kept inside the brand's cool range so the six read as one family */
  tint: string;
  /** small label on the card */
  badge: string;
  name: string;
  short: string;
  /** the card's paragraph: a complete sentence that stands on its own */
  pitch: string;
  summary: string;
  icon: "brain" | "workflow" | "bot" | "voice" | "app" | "compass" | "shield";
  shape: 0 | 1 | 2;
  capabilities: string[];
  workflow: WorkflowStep[];
  outcomes: { metric: string; label: string }[];
  faq: { q: string; a: string }[];
  /** renders the card/page with a spotlight treatment (pentest) */
  featured?: boolean;
};

export const SERVICES: Service[] = [
  {
    slug: "security-testing",
    badge: "Free AI Pentesting",
    tint: "#5b8cff",
    name: "Security Testing",
    short: "Hacker-grade AI pentests — first one free, proof verified.",
    pitch:
      "Autonomous attackers test your web apps, APIs, cloud and networks the way a stranger would — then every finding is re-run and proven before it reaches your report.",
    summary:
      "Our AI pentesting agents attack the systems you own — web, API and cloud surfaces from outside; perimeter, internal networks, Active Directory and OT from inside; and the same coverage fully offline on your own servers. Your first assessment is free: scope a target, confirm authorisation, and get a verified report with replayable proof and fix guidance.",
    icon: "shield",
    shape: 1,
    featured: true,
    capabilities: [
      "Web, API & cloud penetration testing",
      "Internal & external network testing",
      "Active Directory attack-path analysis",
      "OT / ICS testing — read-only by rule",
      "Air-gapped deployment on your servers",
      "Verified reports with replayable proof",
    ],
    workflow: [
      { label: "Scope", detail: "You authorise the target" },
      { label: "Map", detail: "Attack surface, black-box" },
      { label: "Attack", detail: "Exploits, chained" },
      { label: "Verify", detail: "Proof re-run independently" },
      { label: "Report", detail: "Evidence + fixes" },
    ],
    outcomes: [
      { metric: "Free", label: "First pentest, no card" },
      { metric: "Minutes", label: "To first critical finding" },
      { metric: "Re-verified", label: "Every finding, always" },
    ],
    faq: [
      {
        q: "Is the first pentest really free?",
        a: "Yes. You scope a target you are authorised to test, we run the assessment, and you get the verified report — no card, no pricing page, no obligation to continue.",
      },
      {
        q: "How is this different from a vulnerability scanner?",
        a: "A scanner reports what might be vulnerable. Our agents attempt the exploit, chain weaknesses into a worked attack path, and record evidence — then each finding is re-run independently before it reaches your report.",
      },
    ],
  },
  {
    slug: "ai-development",
    badge: "Custom AI",
    tint: "#5b8cff",
    name: "AI Development",
    short: "Custom models, built for one job and measured on it.",
    pitch:
      "Models trained on your data, your edge cases and your constraints, then measured against a baseline we agree on before anything ships.",
    summary:
      "When an off-the-shelf model can't see your data or your edge cases, we build the one that can — from architecture and training through evaluation and deployment.",
    icon: "brain",
    shape: 2,
    capabilities: [
      "Machine learning models",
      "Neural network architecture",
      "Custom algorithms",
      "Model training and optimization",
      "Evaluation harnesses",
      "Inference cost tuning",
    ],
    workflow: [
      { label: "Data audit", detail: "What you have" },
      { label: "Baseline", detail: "The number to beat" },
      { label: "Train", detail: "Iterate fast" },
      { label: "Evaluate", detail: "Held-out truth" },
      { label: "Deploy", detail: "Versioned" },
    ],
    outcomes: [
      { metric: "Weeks", label: "To first working model" },
      { metric: "Held-out", label: "Evaluation, always" },
      { metric: "Yours", label: "Weights and code" },
    ],
    faq: [
      {
        q: "Do we need our own data?",
        a: "Usually some. We'll tell you in the first week whether what you have is enough, and what it would take to close the gap.",
      },
      {
        q: "Who owns the model?",
        a: "You do — weights, code and training pipeline, delivered to your infrastructure.",
      },
    ],
  },
  {
    slug: "process-automation",
    badge: "Automation",
    tint: "#38bdf8",
    name: "Process Automation",
    short: "Take the repetitive path out of someone's day.",
    pitch:
      "We map the process as it is actually run, automate the steps that never needed a person, and route the exceptions to someone who does.",
    summary:
      "We map the work as it is actually done, then automate the parts that never needed a human — document handling, data entry, hand-offs between systems that don't talk.",
    icon: "workflow",
    shape: 0,
    capabilities: [
      "Workflow optimization",
      "Document processing",
      "Data entry automation",
      "Business process integration",
      "Exception routing",
      "Audit trails",
    ],
    workflow: [
      { label: "Intake", detail: "Email · PDF · form" },
      { label: "Extract", detail: "Fields + context" },
      { label: "Validate", detail: "Rules & checks" },
      { label: "Route", detail: "System or human" },
      { label: "Record", detail: "Logged, auditable" },
    ],
    outcomes: [
      { metric: "Minutes → seconds", label: "Per document" },
      { metric: "100%", label: "Of runs logged" },
      { metric: "Humans", label: "On exceptions only" },
    ],
    faq: [
      {
        q: "What if the automation gets something wrong?",
        a: "Low-confidence cases route to a person by design. The system is built to ask rather than guess.",
      },
      {
        q: "Will it work with our legacy systems?",
        a: "Usually. If there's no API we'll work through the layer that exists — exports, queues, or a controlled integration.",
      },
    ],
  },
  {
    slug: "chatbot-development",
    badge: "Conversational AI",
    tint: "#6366f1",
    name: "Chatbot Development",
    short: "Assistants that hold context and resolve, not deflect.",
    pitch:
      "Assistants with real tool access and grounded answers, so a conversation ends in a resolved order rather than a link to the help centre.",
    summary:
      "Retrieval-grounded assistants with real tool access, so a conversation can end in a changed subscription or a refunded order instead of a link to a help page.",
    icon: "bot",
    shape: 0,
    capabilities: [
      "Natural language understanding",
      "Multi-platform integration",
      "Context-aware responses",
      "Conversation analytics",
      "Tool and API access",
      "Human handoff",
    ],
    workflow: [
      { label: "Message", detail: "Web · app · chat" },
      { label: "Ground", detail: "Your knowledge" },
      { label: "Decide", detail: "Answer or act" },
      { label: "Act", detail: "Call your API" },
      { label: "Hand off", detail: "When it should" },
    ],
    outcomes: [
      { metric: "Grounded", label: "Answers cite sources" },
      { metric: "Tooled", label: "It can act, not just talk" },
      { metric: "Measured", label: "Resolution, not deflection" },
    ],
    faq: [
      {
        q: "How do you stop it making things up?",
        a: "Answers are grounded in retrieved documents and checked before they're sent. When there's no source, the assistant says so and hands over.",
      },
      {
        q: "Which channels can it run on?",
        a: "Web, in-app, WhatsApp, Slack, Teams and most ticketing platforms.",
      },
    ],
  },
  {
    slug: "voice-agents",
    badge: "Realtime Voice",
    tint: "#0ea5e9",
    name: "Voice Agents",
    short: "Phone and in-app voice at human latency.",
    pitch:
      "Voice that answers on the first ring, survives interruptions, completes the booking, and hands over to a person the moment it should.",
    summary:
      "Real-time voice agents that answer, understand and act on the call — booking, confirming, triaging — with barge-in, interruption handling and a clean path to a person.",
    icon: "voice",
    shape: 1,
    capabilities: [
      "Speech recognition",
      "Natural voice synthesis",
      "Multi-language support",
      "Real-time processing",
      "Barge-in and interruption handling",
      "Live transfer to staff",
    ],
    workflow: [
      { label: "Call", detail: "Inbound or out" },
      { label: "Transcribe", detail: "Streaming ASR" },
      { label: "Reason", detail: "Intent + context" },
      { label: "Speak", detail: "Sub-second" },
      { label: "Transfer", detail: "To a person" },
    ],
    outcomes: [
      { metric: "< 1s", label: "Response latency target" },
      { metric: "24/7", label: "Line coverage" },
      { metric: "Any hour", label: "Calls never queue" },
    ],
    faq: [
      {
        q: "Will callers know it's an AI?",
        a: "Yes — we disclose it at the start of every call. It's both the right thing and, in many places, the law.",
      },
      {
        q: "What happens when it can't help?",
        a: "It transfers to a human with the transcript and context already attached.",
      },
    ],
  },
  {
    slug: "app-development",
    badge: "Product Build",
    tint: "#8b5cf6",
    name: "App Development",
    short: "Products with intelligence in the core flow.",
    pitch:
      "Web and mobile products with the intelligence in the core flow, shipped weekly with the analytics that show whether it is working.",
    summary:
      "Web and mobile products where the AI isn't a sidebar feature — it's the thing the product does. Shipped with the analytics to tell you whether it works.",
    icon: "app",
    shape: 2,
    capabilities: [
      "Cross-platform development",
      "AI-powered features",
      "Real-time analytics",
      "Cloud integration",
      "Design systems",
      "App store delivery",
    ],
    workflow: [
      { label: "Shape", detail: "Flows & scope" },
      { label: "Design", detail: "System first" },
      { label: "Build", detail: "Ship weekly" },
      { label: "Instrument", detail: "Real usage" },
      { label: "Release", detail: "Store or web" },
    ],
    outcomes: [
      { metric: "Weekly", label: "Shippable builds" },
      { metric: "One", label: "Codebase, both platforms" },
      { metric: "Day one", label: "Analytics in place" },
    ],
    faq: [
      {
        q: "Native or cross-platform?",
        a: "Cross-platform by default, native where the experience genuinely needs it. We'll say which, and why.",
      },
      {
        q: "Can you work with our existing app?",
        a: "Yes — most of our app work is adding intelligence to a product that already has users.",
      },
    ],
  },
  {
    slug: "ai-consulting",
    badge: "Advisory",
    tint: "#2dd4bf",
    name: "AI Consulting",
    short: "Where AI pays off for you — and where it doesn't.",
    pitch:
      "A short, honest engagement that ends in a ranked list of opportunities: what each is worth, what it costs, and which one to start on.",
    summary:
      "A short, honest engagement that ends in a ranked list of opportunities, what each is worth, what each costs, and which one to start on Monday.",
    icon: "compass",
    shape: 1,
    capabilities: [
      "AI strategy development",
      "Technology assessment",
      "Implementation planning",
      "ROI analysis",
      "Build-vs-buy review",
      "Team enablement",
    ],
    workflow: [
      { label: "Interview", detail: "Teams & systems" },
      { label: "Map", detail: "Where time goes" },
      { label: "Size", detail: "Value vs effort" },
      { label: "Rank", detail: "What's first" },
      { label: "Plan", detail: "A real roadmap" },
    ],
    outcomes: [
      { metric: "2–4 wks", label: "Typical engagement" },
      { metric: "Ranked", label: "Opportunities, costed" },
      { metric: "No lock-in", label: "Build it with anyone" },
    ],
    faq: [
      {
        q: "Do you only recommend things you build?",
        a: "No. Plenty of our recommendations are 'buy this tool' or 'don't do this yet'. The report is useful whoever builds it.",
      },
      {
        q: "Who should be in the room?",
        a: "The people doing the work, and someone who can approve a budget. That's usually enough.",
      },
    ],
  },
];

export const getService = (slug: string) => SERVICES.find((s) => s.slug === slug);
