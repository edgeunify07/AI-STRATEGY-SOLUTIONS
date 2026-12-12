export type Article = {
  slug: string;
  tag: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: number;
  author: string;
  featured?: boolean;
  /** plain-paragraph body; blank lines split paragraphs */
  body: string[];
};

export const ARTICLES: Article[] = [
  {
    slug: "scanner-vs-attacker-proof",
    tag: "Field notes",
    title: "A scanner flags what might break. An attacker proves what does.",
    excerpt:
      "Why 'possible vulnerability' lists fail security reviews — and what changes when every finding has to survive an independent replay before it is reported.",
    date: "2026-11-18",
    readTime: 6,
    author: "AI Strategy Security Team",
    featured: true,
    body: [
      "Every security team knows the ritual. A scanner sweeps the surface, returns a spreadsheet of 'possible' issues — hundreds of rows, most of them theoretical — and everyone agrees to argue about the top ten. The spreadsheet says what might be vulnerable. It never says what actually breaks.",
      "That gap is where real incidents live. A medium-severity finding that a scanner lists as informational can be a working exploit in the wrong three requests. Conversely, the critical alert at the top of the list sometimes cannot be triggered at all. Without attempting the attack, nobody can tell the difference — so teams either chase ghosts or ignore the real thing.",
      "Autonomous pentesting closes the gap by doing the thing a human tester does, at machine scale: map the surface, attempt the exploit, chain weaknesses into a worked attack path, and record evidence for every step. If the access-control flaw really returns another customer's record, the report contains the request, the response, and the replay steps — not an opinion.",
      "The second half matters as much as the first. Every candidate finding is re-run independently and judged on its own evidence before it is written up. Findings that cannot be reproduced do not ship. That single rule changes the character of the report: instead of a long list to negotiate, you get a short list to act on, where every row is known-real.",
      "For auditors and engineers alike, that distinction is the whole ballgame. A verified finding can be assigned, fixed and re-tested with confidence. A 'possible' one can only be argued about. If your security reviews keep stalling on maybes, the fix is not a better scanner — it is proof.",
    ],
  },
  {
    slug: "three-small-flaws-one-breach",
    tag: "Attack chains",
    title: "Three small flaws walk into a breach",
    excerpt:
      "Medium issues are rarely the story. The story is the low-severity foothold chained with a misconfiguration into domain dominance. Here is how the chain forms.",
    date: "2026-11-04",
    readTime: 7,
    author: "AI Strategy Security Team",
    body: [
      "Run a scanner across almost any organisation and you will get the same output: a handful of mediums, a pile of lows, and a polite suggestion to patch the criticals first. What the scanner cannot tell you is how the mediums talk to each other.",
      "Consider a chain we see in different clothing again and again. Step one is unremarkable: a verbose error message that leaks an internal hostname. Step two: a forgotten staging API that answers without authentication and confirms which cloud bucket backs the uploads. Step three: the bucket's policy allows listing, and inside sits a service-account key with more rights than anyone remembers granting.",
      "No single step is a headline. Together they are a complete route from the public internet to production data — and every link in it was individually rated 'low' or 'medium' by something that assessed it in isolation.",
      "This is why attack-path thinking matters more than severity sorting. Autonomous agents are good at exactly this: they hold the whole map in mind, try the combinations, and demonstrate the route end to end. The report then shows the path as a story — foothold, escalation, impact — so defenders can break the chain at its cheapest link instead of patching forty findings and hoping.",
      "When you review your next report, do not start at the top of the severity list. Start at the first step of the longest path. That is usually where the breach begins.",
    ],
  },
  {
    slug: "testing-factories-robots-fleets-safely",
    tag: "OT & physical AI",
    title: "Testing factories, robots and fleets without touching live controls",
    excerpt:
      "Read-only OT rules, management-plane testing for robotics, and fleet infrastructure checks that stop at the vehicle boundary — physical impact, safely scoped.",
    date: "2026-10-21",
    readTime: 8,
    author: "AI Strategy Security Team",
    body: [
      "Operational technology changes the ethics of testing. In IT, a crashed service is an incident report. On a factory floor, the wrong command can stop a line, damage equipment, or hurt someone. So OT assessment starts from a hard rule: read-only. No write, control or state-change commands are ever sent to industrial equipment — discovery and analysis observe, they do not actuate.",
      "Within that rule, there is still a great deal to test. The networks that carry OT traffic, the engineering workstations that program controllers, the historians and jump hosts that bridge IT and OT — these are conventional systems with conventional weaknesses, and they are exactly how real intrusions reach the physical layer.",
      "Robotics follows the same shape. The robot itself is rarely the softest target; the management plane is — the cloud dashboard, the fleet API, the update channel that decides what code the machine runs tomorrow. Testing those surfaces rigorously covers most of the practical risk without ever issuing a motion command.",
      "Vehicles and drones sit on the same boundary. Fleet services, telematics backends and operator consoles are fair game and high value. Onboard control systems are not part of a standard assessment, and should not be: the surrounding infrastructure is where defensive effort pays, and where an attacker would realistically begin.",
      "The principle throughout is proportionality: attack everything that can be attacked safely, prove what you find, and keep a bright line around anything that could move, heat, pressurise or steer. Physical impact, safely scoped, is not a contradiction — it is the job description.",
    ],
  },
  {
    slug: "inside-an-air-gapped-assessment",
    tag: "Offline testing",
    title: "Inside an air-gapped assessment",
    excerpt:
      "What changes when the tester runs entirely on your servers with a local model: deployment shape, data guarantees, and which test types still apply offline.",
    date: "2026-10-07",
    readTime: 6,
    author: "AI Strategy Security Team",
    body: [
      "Some environments cannot phone home. Classified networks, isolated plants, air-gapped control rooms — the test data itself is too sensitive to leave, and outbound connectivity is either absent or heavily policed. For years that meant no testing, or testing so watered down it barely counted.",
      "The offline deployment changes the shape rather than the substance. The same pentesting platform — web, API, network and OT coverage — runs on servers inside your perimeter, driven by a locally hosted model. Requests, evidence and reports stay on your hardware. Nothing crosses the gap because there is no gap to cross.",
      "What changes in practice? Deployment takes an afternoon instead of a ticket queue: a hardened host, the agent, and a local model sized to your hardware. Scoping works the same way — targets are declared and authorised inside the boundary. And the report is generated where the evidence lives, so chain-of-custody questions simply do not arise.",
      "What does not change is the standard of proof. Findings are still exploited rather than flagged, still re-verified independently, still delivered with replay steps. Offline limits the platform's connectivity, not its rigour.",
      "If your most sensitive systems are also your least tested, an air-gapped assessment is usually the fastest way to close that gap — and the only one that respects why the air gap exists in the first place.",
    ],
  },
  {
    slug: "what-an-auditor-wants-from-a-pentest",
    tag: "Compliance evidence",
    title: "What an auditor actually wants from a pentest",
    excerpt:
      "Scope records, replayable proof and remediation guidance mapped to OWASP, CWE, PCI DSS and NIST CSF — the evidence pack behind SOC 2, ISO 27001 and HIPAA reviews.",
    date: "2026-09-23",
    readTime: 5,
    author: "AI Strategy Security Team",
    body: [
      "Ask an auditor what they want from a pentest and the answer is disappointingly practical. Not a logo. Not a score. They want to see that a defined scope was tested by a competent method, that the results carry evidence, and that the organisation responded to what was found.",
      "That translates into three artefacts. First, the scope record: which systems, which window, who authorised it. Second, proof per finding — the request that worked, the response that shouldn't have, tagged against OWASP and CWE so different reviewers read the same language. Third, remediation guidance and a retest showing the fix held.",
      "Frame alignment helps more than volume. Mappings to PCI DSS requirements, NIST CSF categories and the control families behind SOC 2 and ISO 27001 let evidence drop straight into audit workpapers instead of requiring translation. HIPAA reviews ask the same questions in different words: was risk analysis performed, were findings addressed, is there a record?",
      "One honest caveat: no test certifies compliance by itself. Acceptance is always the auditor's call, and some frameworks restrict who may perform testing. The practical move is to share a sample report with your auditor before relying on it — a five-minute conversation that saves a finding later.",
      "Done this way, a pentest stops being a compliance tax and becomes what it should have been all along: a repeatable, evidenced ritual that makes the next audit boring. Boring is underrated.",
    ],
  },
  {
    slug: "ai-pentest-vs-human-pentest",
    tag: "Method",
    title: "AI pentest or human pentest? When each earns its place",
    excerpt:
      "Agents are tireless, fast and re-runnable; humans are better at weird business logic. A practical split for teams deciding how to spend their testing budget.",
    date: "2026-09-09",
    readTime: 6,
    author: "AI Strategy Security Team",
    body: [
      "The honest answer to 'AI or human pentest?' is that they are good at different things, and pretending otherwise wastes budget in both directions.",
      "Agents win on coverage, speed and repetition. They map an entire surface in minutes, try thousands of variations without fatigue, chain small flaws into paths a checklist would miss, and — crucially — can be re-run the day after a fix to prove it held. For release-cycle testing, continuous coverage and any surface that changes often, that profile is hard to beat.",
      "Humans win where the system is weird. Business-logic abuse that depends on understanding why a workflow exists. Social and procedural attacks. Environments where the interesting questions are about intent rather than configuration. A skilled tester brings judgement about what matters; an agent brings stamina about what exists.",
      "The practical split most mature teams land on: automated, verified pentesting for breadth and cadence — every release, every quarter, after every significant change — and targeted human engagements for depth where the business logic is novel or the blast radius is physical.",
      "Whichever you choose, hold both to the same standard: demonstrated proof, independently checked, with remediation guidance a developer can act on. Method is negotiable. Evidence is not.",
    ],
  },
];

export const getArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
