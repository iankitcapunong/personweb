export const site = {
  name: "Ian Kit Capunong",
  short: "Ian Kit.",
  /** Shown next to the name, like a verified tick. Set to false to hide. */
  verified: false,
  photo: "/Iankit.jpg",
  location: "Hinatuan, Surigao del Sur, Philippines",
  role: "Developer & AI Automation Builder",
  /** Drop a resume.pdf into /public and set this to "/resume.pdf" to show the button. */
  resumeUrl: "",
  email: "yayan.cap12@gmail.com",
  /** GitHub username for the live Activity card (contribution graph + recent repos). */
  github: "iankitcapunong",
  /** Repos left out of the "Recently pushed" list on the GitHub card. */
  githubHiddenRepos: ["reporting101"],
  about: [
    "Hi, I'm a Developer and AI Automation Builder passionate about creating digital solutions that make businesses more efficient.",
    "I specialize in building web applications, automating workflows, and connecting different platforms to create seamless digital experiences. My experience includes working with JavaScript, Python, Vue.js, Supabase, GoHighLevel, and n8n to develop applications, CRM systems, and AI-powered automation solutions.",
    "I'm also a daily user of AI-assisted development tools like Claude Code. I use AI to accelerate development, explore solutions, debug problems, and build features faster while maintaining an understanding of the underlying code and implementation.",
    "Beyond writing code, I enjoy figuring out how systems work together, identifying repetitive processes that can be automated, and turning ideas into functional products. I believe technology should do more than just work; it should solve real problems and create measurable value.",
    "I'm continuously learning, experimenting with new technologies, and building projects that combine software development, AI, and automation.",
    "My goal is simple: Build useful technology, automate the repetitive, and create solutions that make a difference.",
  ],
};

/** The bulleted list in the Experience card. */
export const experience = [
  {
    title: "GoHighLevel Developer",
    org: "Built client funnels and sites inside GoHighLevel, wiring lead capture forms into the CRM and setting up calendar bookings and chat widgets so leads could book without back-and-forth.",
    year: "2024 — 2025",
  },
  {
    title: "Developer & AI Automation Builder",
    org: "Building web applications, CRM systems and AI-powered automations with JavaScript, Python, Vue.js, Supabase, GoHighLevel and n8n, connecting platforms and automating repetitive processes so businesses run more efficiently.",
    year: "2025 — Present",
  },
];

/** Grouped chips in the Tech Stack card. */
export const techStack = [
  {
    group: "Frontend Development",
    items: ["HTML5", "CSS3", "JavaScript"],
  },
  {
    group: "Frameworks & Libraries",
    items: ["React", "Next.js", "Vue", "Vuetify", "Bootstrap"],
  },
  {
    group: "Backend (Basic Knowledge)",
    items: ["Node.js", "Python", "PostgreSQL", "Supabase"],
  },
  { group: "Tools & Workflow", items: ["Git & GitHub", "VS Code", "Figma"] },
  { group: "Automation", items: ["n8n", "GoHighLevel"] },
  { group: "AI Tools", items: ["Claude Code", "Codex", "ChatGPT", "Cursor", "Lovable"] },
  { group: "Deployment", items: ["Vercel", "Hostinger"] },
];

/** Rows in the Certifications card. `image` opens in a modal when clicked. */
export const certifications = [
  { name: "HubSpot Certificate", issuer: "Coursera", year: "2024", image: "/cert1.png" },
  { name: "HTML Essentials", issuer: "Certification", year: "2023", image: "/html.jpg" },
  { name: "CSS Essentials", issuer: "Certification", year: "2023", image: "/css.jpg" },
  { name: "JavaScript Essentials", issuer: "Certification", year: "2023", image: "/javascript.jpg" },
];

/**
 * Optional photo strip at the bottom. Drop images into /public and list them
 * here, e.g. ["/gallery/1.jpg", "/gallery/2.jpg"]. Empty = section hidden.
 */
export const gallery: string[] = [];
