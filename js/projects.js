/* ==========================================================================
   CURATED PROJECTS
   These are the projects that appear as case-study cards in the Work section.
   Add, remove or reorder freely. Every project needs a unique `id`.

   Optional links:
     links: { live: "https://...", repo: "https://github.com/..." }

   `art` controls the generated cover art. Available styles:
     editor, components, dashboard, map, terminal, mobile, mesh
   ========================================================================== */

const PORTFOLIO_CATEGORIES = {
  all: "All work",
  "full-stack": "Full stack",
  frontend: "Frontend",
  ai: "AI & data",
  "open-source": "Open source"
};

const PORTFOLIO_PROJECTS = [
  {
    id: "lumen",
    title: "Lumen",
    subtitle: "AI research workspace",
    category: "ai",
    year: "2025",
    featured: true,
    art: "editor",
    accent: "#d8ff5f",
    description:
      "An AI research desk that turns scattered sources into structured, citation-backed notes.",
    longDescription:
      "Lumen is a calm workspace for people who think across dozens of tabs. It ingests PDFs, articles and raw notes, then helps you synthesise them into an outline you can actually trust. Every generated sentence keeps a direct line back to its source — because an answer without provenance is just another opinion.",
    role: "Product design & full-stack engineering",
    tags: ["React", "TypeScript", "PostgreSQL", "LLM APIs"],
    highlights: [
      "Grounded answers with inline, inspectable citations",
      "Streaming synthesis across large document sets",
      "Local-first drafts with background synchronisation"
    ],
    details: [
      { label: "Timeline", value: "10 weeks" },
      { label: "Team", value: "Solo build" },
      { label: "Status", value: "Private beta" }
    ],
    links: {}
  },
  {
    id: "orbit",
    title: "Orbit",
    subtitle: "Composable UI system",
    category: "open-source",
    year: "2025",
    featured: true,
    art: "components",
    accent: "#b9a7ff",
    description:
      "A composable React component library built for teams that care about the details.",
    longDescription:
      "Orbit is an accessible, headless-first component system with opinionated defaults and escape hatches everywhere. It was born from rebuilding the same primitives across three products, and now powers interfaces used by thousands of people every day.",
    role: "Design systems & open source",
    tags: ["React", "TypeScript", "Radix", "Storybook"],
    highlights: [
      "38 accessible components with keyboard-first interactions",
      "Themeable design tokens with zero runtime CSS-in-JS",
      "Automated visual regression and a11y checks in CI"
    ],
    details: [
      { label: "Downloads", value: "12k / month" },
      { label: "License", value: "MIT" },
      { label: "Contributors", value: "24" }
    ],
    links: {}
  },
  {
    id: "northstar",
    title: "Northstar",
    subtitle: "Real-time product analytics",
    category: "full-stack",
    year: "2024",
    featured: false,
    art: "dashboard",
    accent: "#7ae7d4",
    description:
      "A real-time analytics workspace for teams that need signal, not another dashboard.",
    longDescription:
      "Northstar distils product telemetry into a handful of decisions instead of a wall of vanity charts. Event streams land in ClickHouse, queries are composed as composable blocks, and the interface makes it easy to go from a trend to the underlying session in two clicks.",
    role: "Full-stack engineering & data design",
    tags: ["Next.js", "ClickHouse", "tRPC", "Tailwind"],
    highlights: [
      "Sub-second queries across hundreds of millions of events",
      "Composable funnel, retention and cohort blocks",
      "Shareable reports with role-aware access"
    ],
    details: [
      { label: "Scale", value: "400M events / mo" },
      { label: "Latency", value: "< 300ms p95" },
      { label: "Status", value: "Live" }
    ],
    links: {}
  },
  {
    id: "meridian",
    title: "Meridian",
    subtitle: "Map-first travel journal",
    category: "frontend",
    year: "2024",
    featured: false,
    art: "map",
    accent: "#ffb86b",
    description:
      "A quiet travel journal that maps the places you've been and the stories behind them.",
    longDescription:
      "Meridian treats travel as a collection of fragments, not a checklist. Drop a pin, attach a photo or a sentence, and watch the trip draw itself. The whole experience is built around an offline-first map, buttery gestures, and a reading view designed for slow evenings.",
    role: "Product design & frontend engineering",
    tags: ["Svelte", "Mapbox", "IndexedDB", "PWA"],
    highlights: [
      "Fully offline map, photo and note capture",
      "Animated route reconstruction from location history",
      "Private-by-default trip sharing"
    ],
    details: [
      { label: "Role", value: "Design + build" },
      { label: "Platform", value: "Web / PWA" },
      { label: "Status", value: "Live" }
    ],
    links: {}
  },
  {
    id: "relay",
    title: "Relay",
    subtitle: "Webhook debugging workbench",
    category: "open-source",
    year: "2023",
    featured: false,
    art: "terminal",
    accent: "#ff9074",
    description:
      "A developer-first workbench for inspecting, replaying and sharing webhook events.",
    longDescription:
      "Relay gives webhooks somewhere to land. Point any service at a unique Relay URL, inspect the raw payload, transform it with a small JS sandbox, and replay it against localhost or a staging environment. Built to remove the guesswork from integrations.",
    role: "Developer tooling & open source",
    tags: ["Go", "WebSockets", "React", "SQLite"],
    highlights: [
      "Live event stream over WebSockets",
      "One-click replay to any endpoint",
      "Shareable, redacted request snapshots"
    ],
    details: [
      { label: "Users", value: "1.8k developers" },
      { label: "License", value: "MIT" },
      { label: "Status", value: "Open source" }
    ],
    links: {}
  },
  {
    id: "tempo",
    title: "Tempo",
    subtitle: "Focus timer, reimagined",
    category: "frontend",
    year: "2023",
    featured: false,
    art: "mobile",
    accent: "#f2da83",
    description:
      "A gentle focus timer and habit tracker that keeps working when the internet doesn't.",
    longDescription:
      "Tempo pairs a deliberately simple timer with a forgiving habit log. No streak anxiety, no dashboards demanding attention — just a clear view of where your time went. It runs as a local-first PWA with optional encrypted sync across devices.",
    role: "Product design & frontend engineering",
    tags: ["Svelte", "TypeScript", "IndexedDB", "Web Crypto"],
    highlights: [
      "Offline-first with encrypted cross-device sync",
      "Ambient focus soundscapes synthesised in the browser",
      "Reduced-motion and screen-reader friendly design"
    ],
    details: [
      { label: "Size", value: "42kb JS" },
      { label: "Platform", value: "Web / PWA" },
      { label: "Status", value: "Live" }
    ],
    links: {}
  }
];
