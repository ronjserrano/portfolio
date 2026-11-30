/* ==========================================================================
   PORTFOLIO CONFIG
   This is the only file you need to touch to make the site yours.
   Search for "EDIT" to find the important fields.
   ========================================================================== */

const PORTFOLIO_CONFIG = {
  identity: {
    name: "Micmikhai", // EDIT if you want a different display name
    firstName: "Micmikhai",
    initials: "M", // EDIT — used in the logo, avatar and social image
    role: "Full-stack developer", // EDIT — your title
    location: "Remote", // EDIT — your city, or leave as Remote
    timeZone: "UTC", // EDIT — used for the live local time in the footer
    email: "237180045+ronjserrano@users.noreply.github.com", // EDIT — replace with your preferred contact email
    availability: "Available for select projects",
    available: true
  },

  hero: {
    eyebrow: "Portfolio / 2026",
    heading: "I build digital products with <em>purpose</em> & polish.",
    intro:
      "I'm a full-stack developer turning complex problems into fast, intuitive software — from the first wireframe to the final deploy.",
    primaryCta: { label: "Explore my work", href: "#work" },
    secondaryCta: { label: "Start a conversation", href: "#contact" }
  },

  about: {
    kicker: "A little context",
    heading: "Engineer by craft.<br><em>Product thinker</em> by default.",
    lead:
      "I care about the whole product, not just the ticket. The architecture, the copy, the empty states, the 40ms interaction that makes an interface feel alive.",
    paragraphs: [
      "My sweet spot is early-stage product work: taking a fuzzy idea, finding the shortest honest path to something useful, and building it well enough to grow. I move comfortably between design tools, APIs, databases, and deployment pipelines.",
      "When I'm not shipping, I'm usually reverse-engineering interfaces I admire, contributing to open source, or collecting far too many unfinished side projects."
    ],
    principles: [
      {
        number: "01",
        title: "Problem before stack",
        text: "The best technical decision starts with a clear understanding of the person on the other side of the screen."
      },
      {
        number: "02",
        title: "Make it tangible",
        text: "I prototype early and often. A working rough edge teaches more than a perfect diagram."
      },
      {
        number: "03",
        title: "Sweat the last 10%",
        text: "Performance, accessibility and thoughtful details are not polish — they are the product."
      }
    ]
  },

  github: {
    // Your public profile stats and repositories are loaded from GitHub.
    username: "ronjserrano",
    profileUrl: "https://github.com/ronjserrano",
    repoLimit: 6,
    cacheMinutes: 20,
    exclude: [],
    // Repos with this topic are highlighted in the archive. Set the topic on
    // any GitHub repo to mark it as a featured project.
    featuredTopic: "portfolio"
  },

  socials: [
    { label: "GitHub", href: "https://github.com/ronjserrano", icon: "github" },
    // EDIT: add your real LinkedIn / X / other links here when you have them.
    { label: "LinkedIn", href: "https://www.linkedin.com/", icon: "linkedin" },
    { label: "X / Twitter", href: "https://x.com/", icon: "x" }
  ],

  skills: [
    "TypeScript",
    "React",
    "Next.js",
    "Node.js",
    "PostgreSQL",
    "Python",
    "Tailwind CSS",
    "AWS",
    "Docker",
    "Figma",
    "GraphQL",
    "Go"
  ],

  stack: [
    {
      label: "Frontend",
      items: ["React / Next.js", "TypeScript", "Svelte", "Tailwind CSS", "Motion & interaction"]
    },
    {
      label: "Backend",
      items: ["Node.js / Bun", "PostgreSQL", "Python", "Go", "REST & GraphQL"]
    },
    {
      label: "Platform",
      items: ["AWS", "Vercel", "Docker", "CI / CD", "Observability"]
    },
    {
      label: "Craft",
      items: ["Product strategy", "Interface design", "Prototyping", "Accessibility", "Technical writing"]
    }
  ],

  seo: {
    title: "Micmikhai — Full-stack developer",
    description:
      "Portfolio of Micmikhai (@ronjserrano) — projects, experiments and open-source work.",
    url: "https://ronjserrano.github.io/", // EDIT after choosing your repository name
    ogImage: "assets/og-image.png"
  }
};
