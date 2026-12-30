export const SITE = {
  name: "Aditya Raul",
  role: "Software Developer & AI Engineer",
  location: "Navi Mumbai, Maharashtra, India",
  coordinates: "19.0330° N · 73.0297° E",
  email: "adityaraulco@gmail.com",
  linkedinDisplay: "linkedin.com/in/adityakraul",
  resumeUrl: "/Aditya_Raul_Resume.pdf",
  galleryUrl: "https://photos.adityaraul.in/",
  brandUrl: "https://lastbenchscholar.com/",
  agencyUrl: "https://lastbs.org",
  socials: [
    { label: "GitHub", href: "https://github.com/RaulLit" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/adityakraul/" },
    { label: "X / Twitter", href: "https://x.com/adityakraul" },
    { label: "Instagram", href: "https://www.instagram.com/notadityaraul/" },
  ],
};

export const PROJECTS = [
  {
    id: "lastbenchscholar",
    index: "01",
    title: "LastBenchScholar",
    category: "Platform Ecosystem",
    scope: "Founder & Full-Stack Lead",
    summary:
      "A student-centric ecosystem of connected web applications designed around collaboration, learning, and everyday growth.",
    detail:
      "Conceived and built from the ground up as an umbrella brand connecting independent tools under one identity layer. Rather than shipping disconnected student utilities, every product shares a cohesive UX language, deployment pipeline, and centralized authentication backbone.",
    highlights: [
      "Unified brand shell linking SSO, real-time chat, and publishing apps",
      "Built for fast iteration with modular Next.js and Node.js services",
      "Focused on clarity, accessibility, and practical student workflows",
    ],
    tech: ["Next.js", "Node.js", "Tailwind CSS"],
    image: "/projects/lastbenchscholar.png",
    imageTone: "dark",
    aspect: "16 / 9",
    links: {
      live: "https://lastbenchscholar.com/",
    },
  },
  {
    id: "sso",
    index: "02",
    title: "Single Sign-On",
    category: "Identity & Security",
    scope: "Software Engineer",
    summary:
      "Centralized authentication service uniting every application inside the LastBenchScholar ecosystem behind one identity.",
    detail:
      "Designed to eliminate redundant logins and fragmented user sessions across subdomains. Uses Redis for fast session state management, MongoDB for durable identity storage, Firebase integrations, and containerized Docker deployments.",
    highlights: [
      "Shared session architecture spanning multiple independent web apps",
      "Redis-backed caching layer for fast token and session lookups",
      "Containerized with Docker for repeatable, isolated deployments",
    ],
    tech: ["Node.js", "Redis", "MongoDB", "Docker", "Firebase", "Pug", "Tailwind CSS"],
    image: "/projects/sso.png",
    imageTone: "light",
    aspect: "16 / 9",
    links: {
      live: "https://sso.lastbenchscholar.com/",
    },
  },
  {
    id: "arena",
    index: "03",
    title: "Arena",
    category: "Competitive Coding · Legacy",
    scope: "Backend & Systems",
    summary:
      "A legacy competitive programming platform built for students to sharpen algorithms and participate in coding contests.",
    detail:
      "Engineered to manage contest schedules, community blog posts, and participant workflows under one roof. Shares the same pragmatic Node.js, MongoDB, Redis, and Docker foundation used across my identity infrastructure.",
    highlights: [
      "Contest discovery, problem sets, and community editorial integration",
      "Backed by MongoDB and Redis for reliable event-day performance",
      "Preserved as a foundational systems project from my college years",
    ],
    tech: ["Node.js", "MongoDB", "Redis", "Docker", "Firebase", "Pug", "Bootstrap"],
    image: "/projects/arena.png",
    imageTone: "light",
    aspect: "16 / 9",
    links: {
      live: "https://arena-4700.onrender.com/",
    },
  },
  {
    id: "hubbie-chat",
    index: "04",
    title: "Hubbie Chat",
    category: "Real-Time Messaging",
    scope: "Full-Stack Developer",
    summary:
      "Real-time student messaging application shaped directly by iterative feedback from active users.",
    detail:
      "Built around low-latency WebSocket communication using Socket.io, supporting direct and group conversations with clean state synchronization across connected clients.",
    highlights: [
      "Bi-directional messaging powered by Socket.io and Node.js",
      "Group conversations and search backed by MongoDB and Firebase",
      "Continuously refined through real student feedback loops",
    ],
    tech: ["React", "Socket.io", "Node.js", "MongoDB", "Firebase", "Material UI"],
    image: "/projects/hubbie_chat.png",
    imageTone: "dark",
    aspect: "16 / 9",
    links: {
      live: "https://chat.lastbenchscholar.com/",
    },
  },
  {
    id: "blogging",
    index: "05",
    title: "Editorial Blog",
    category: "Publishing Platform",
    scope: "Full-Stack Developer",
    summary:
      "Minimalist publishing platform created to encourage practical upskilling and clear writing for students.",
    detail:
      "Strips away cluttered social feeds in favor of focused reading and straightforward authoring, built on a reliable React, Node.js, and MongoDB stack.",
    highlights: [
      "Distraction-free reading experience tuned for student lifestyles",
      "Custom REST API for publishing, categorization, and retrieval",
      "Clean Material UI component foundation",
    ],
    tech: ["React", "Node.js", "MongoDB", "Material UI"],
    image: "/projects/blogging.png",
    imageTone: "light",
    aspect: "16 / 9",
    links: {
      live: "https://blog.lastbenchscholar.com/",
    },
  },
  {
    id: "meteor-strike",
    index: "06",
    title: "Meteor Strike",
    category: "Interactive Experiment",
    scope: "Creative Coding",
    summary:
      "Zero-dependency arcade game exploring frame-by-frame motion with vanilla JavaScript and the HTML Canvas API.",
    detail:
      "A focused study in core browser fundamentals—collision detection, animation loops, and responsive controls—shipped without a single external game framework.",
    highlights: [
      "Custom 2D rendering loop built purely on the Canvas API",
      "Lightweight browser performance with zero library overhead",
      "Open-source code available for inspection on GitHub",
    ],
    tech: ["JavaScript", "Canvas API", "HTML", "CSS"],
    image: "/projects/meteor_strike.png",
    imageTone: "dark",
    aspect: "16 / 9",
    links: {
      live: "https://raullit.github.io/Games/Game%201/index.html",
      code: "https://github.com/RaulLit/RaulLit.github.io/tree/main/Games/Game%201",
    },
  },
  {
    id: "mi-notez",
    index: "07",
    title: "Mi Notez",
    category: "Productivity Utility",
    scope: "Frontend & Cloud",
    summary:
      "Crisp note-keeping web application translating Google's Material design principles into an everyday workspace.",
    detail:
      "Focuses on immediate capture, clean category scanning, and real-time persistence using React and Firebase—open-sourced on GitHub.",
    highlights: [
      "Instant note creation, categorization, and removal flows",
      "Persistent cloud storage powered by Firebase",
      "Open-source React codebase",
    ],
    tech: ["React", "Material UI", "Firebase"],
    image: "/projects/mi_notez.png",
    imageTone: "light",
    aspect: "16 / 9",
    links: {
      live: "https://mi-notez.web.app/",
      code: "https://github.com/RaulLit/mi-notez",
    },
  },
];

export const CAPABILITIES = [
  {
    domain: "Identity & Backend",
    note: "Reliable APIs, session architecture, and real-time services engineered for connected applications.",
    stack: ["Node.js", "Express", "SSO Architecture", "GraphQL", "Socket.io", "Python", "Flask"],
  },
  {
    domain: "Interfaces & Mobile",
    note: "Responsive web and cross-platform experiences with attention to speed, clarity, and polish.",
    stack: ["React", "Next.js", "JavaScript", "HTML / CSS", "Tailwind CSS", "Material UI", "Svelte", "Flutter"],
  },
  {
    domain: "Data & Persistence",
    note: "Pragmatic storage choices balancing fast ephemeral session lookups with structured durability.",
    stack: ["MongoDB", "Redis", "Firebase"],
  },
  {
    domain: "Infrastructure & Craft",
    note: "Repeatable containerized environments, version control discipline, and visual prototyping.",
    stack: ["Docker", "AWS", "Git", "Figma"],
  },
];

export const QUICK_FACTS = [
  { label: "Education", value: "B.E. in Electronics & Telecommunication" },
  { label: "Based In", value: "Navi Mumbai, Maharashtra, India" },
  { label: "Focus", value: "Software & AI Engineering · Web Platforms" },
  { label: "Languages", value: "English, Hindi, Marathi" },
];

export const SHUTTER_PHOTO = {
  src: "/photography/window_droplets.jpg",
  alt: "Monochrome raindrops glistening on a window pane during a monsoon storm",
  caption: "Monsoon Glass — Navi Mumbai",
  plate: "PLATE 00",
};

export const PHOTOGRAPHS = [
  {
    src: "/photography/waterfall.jpg",
    title: "Monsoon Cascade",
    alt: "Scenic waterfall flowing down a lush green mountain slope",
    plate: "PLATE 01",
    orientation: "portrait",
    note: "Western Ghats rain runoff across dark basalt rock.",
  },
  {
    src: "/photography/sunset_on_hills.jpeg",
    title: "Last Light Over the Ridge",
    alt: "Golden hour sunset glowing over rolling hills and mist",
    plate: "PLATE 02",
    orientation: "landscape",
    note: "Dusk settling over distant hills and city lights.",
  },
  {
    src: "/photography/morning_lake_reflection.jpeg",
    title: "Still Water, Early Hour",
    alt: "Peaceful morning lake reflecting surrounding hills and sky",
    plate: "PLATE 03",
    orientation: "landscape",
    note: "Quiet mirror surface before the morning breeze.",
  },
  {
    src: "/photography/monsoon_blue_flower.jpg",
    title: "After the Rain",
    alt: "Close-up photography of a vibrant blue monsoon flower with raindrops",
    plate: "PLATE 04",
    orientation: "portrait",
    note: "Wild monsoon bloom holding beads of water.",
  },
  {
    src: "/photography/hills_blue_sky.jpeg",
    title: "Clear Ridge",
    alt: "Panoramic view of green mountain hills under a clear blue sky",
    plate: "PLATE 05",
    orientation: "landscape",
    note: "Open sky above quiet trails outside the city.",
  },
  {
    src: "/photography/leaflet_and_greenary.jpg",
    title: "Leaf Study",
    alt: "Fresh green leaf macro photograph capturing nature detail",
    plate: "PLATE 06",
    orientation: "portrait",
    note: "Close study of vein texture and natural light.",
  },
  {
    src: "/photography/purple_sunset.jpg",
    title: "Violet Dusk",
    alt: "Stunning purple and magenta sky during evening sunset",
    plate: "PLATE 07",
    orientation: "landscape",
    note: "Brief magenta shift right after sundown.",
  },
  {
    src: "/photography/small_flower_closeup.jpeg",
    title: "Field Macro",
    alt: "Detailed macro photograph of a delicate wild blossom",
    plate: "PLATE 08",
    orientation: "portrait",
    note: "Small wild blossom isolated in shallow focus.",
  },
  {
    src: "/photography/window_droplets.jpg",
    title: "Monsoon Glass",
    alt: "Raindrops glistening on a glass window pane during a monsoon storm",
    plate: "PLATE 09",
    orientation: "landscape",
    note: "High-contrast monochrome frame through storm glass.",
  },
];
