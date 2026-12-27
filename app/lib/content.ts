/*
  Edit everything a visitor reads here. Placeholders are wrapped in [brackets].
*/

const pawprintFlyers = "/projects/pawprint/1.jpg";
const pawprintMap = "/projects/pawprint/2.jpg";
const pawprintFlyerForm = "/projects/pawprint/3.jpg";
const portraitImage = "/images/profile.jpg";
const kitaLanding = "/projects/kita/1.png";
const kitaDashboard = "/projects/kita/2.png";
const kitaReports = "/projects/kita/3.png";
const wedsnapAbout = "/projects/wedsnap/1.jpg";
const wedsnapHome = "/projects/wedsnap/2.jpg";
const wedsnapEvent = "/projects/wedsnap/3.jpg";

export const NAME = "Kent E. Buno";
export const ROLE = "IT Student · Aspiring Software Developer";

export const EMAIL = "bunokent19@gmail.com";
export const PHONE = "09305330367";
export const PHONE_HREF = "tel:+639305330367";
export const HOMETOWN = "San Agustin, Talibon, Bohol";
export const LOCATION = "Day-as, Cebu City";
export const UNIVERSITY = "Cebu Technological University Main Campus";
export const RESUME_URL = "/Kent_Buno_Resume.pdf";

export const GITHUB_URL = "https://github.com/bunokent";
export const GITHUB_LABEL = "github.com/bunokent";
export const LINKEDIN_URL = "https://www.linkedin.com/in/kent-buno-632863330/";
export const LINKEDIN_LABEL = "linkedin.com/in/kent-buno-632863330";

export const PORTRAIT_IMAGE = portraitImage;
export const SCHOOL_LOGO = "/images/ctu-logo.png";
export const SCHOOL_LOGO_ALT = "Cebu Technological University seal";

export const HERO_BIO =
  "Fourth-year IT student building web applications. Interested in full-stack development, systems thinking, and shipping small tools that solve real problems.";

export const AVAILABILITY = "Seeking an internship for the second semester of 2027";

export const ABOUT = [
  "I started with simple scripts in my first year and moved on to full-stack web applications by my third. My coursework has covered data structures, web development and databases. I spend my free time turning coursework ideas into small, shipped tools.",
  "I’m from San Agustin, Talibon, Bohol and currently boarding in Day-as, Cebu City while studying at Cebu Technological University Main Campus.",
  "Currently seeking an internship for the second semester of 2027.",
];

export type SkillGroup = { group: string; items: string[] };

export const SKILLS: SkillGroup[] = [
  {
    group: "Languages",
    items: ["JavaScript", "TypeScript", "PHP", "Python", "C#", "SQL"],
  },
  {
    group: "Frontend Libraries & Tooling",
    items: [
      "React",
      "Astro",
      "HTML5",
      "CSS3",
      "Tailwind CSS",
      "Vite",
      "React Router",
      "TanStack Query",
      "Axios",
      "React Hook Form",
      "Responsive Web Design",
    ],
  },
  {
    group: "Backend Frameworks & API Development",
    items: [
      "Laravel",
      "Django",
      "ASP.NET Core Web API",
      "Entity Framework Core",
      "REST API Development",
      ".NET 10",
      "JWT Authentication",
    ],
  },
  { group: "Databases", items: ["PostgreSQL", "MySQL", "Redis"] },
  { group: "Mobile Development", items: ["React Native", "Expo", "Expo Router", "NativeWind"] },
  {
    group: "Developer Tools & Platforms",
    items: [
      "Git",
      "GitHub",
      "Visual Studio Code",
      "Visual Studio",
      "Postman",
      "pgAdmin",
      "Node.js",
      "npm",
      "Docker",
      "PHPStorm",
      "OpenCode",
      "Neovim",
    ],
  },
  {
    group: "Cloud Services",
    items: ["Firebase", "Cloudinary", "Supabase", "Vercel", "Cloudflare", "Render"],
  },
];

export type ProjectLink = {
  label: string;
  url: string;
};

export type ProjectScreenshot = {
  src: string;
  alt: string;
  caption?: string;
};

export type Project = {
  id: string;
  title: string;
  category: "web" | "mobile";
  role?: string;
  date?: string;
  summary?: string;
  stack?: string[];
  features?: string[];
  links?: ProjectLink[];
  screenshots?: ProjectScreenshot[];
  layout?: "wide" | "tall" | "row";
};

/* Project details and screenshot paths (all images live under public/). */
export const PROJECTS: Project[] = [
  {
    id: "restease",
    title: "Restease",
    category: "web",
    role: "Lead Developer",
    date: "December 2026",
    summary:
      "RestEase is a custom Enterprise Resource Planning (ERP) platform developed for St. William Funeral Home. By centralizing core operations into a single integrated system, it streamlines workflows, boosts operational efficiency, and significantly reduces manual administrative overhead.",
    stack: [
      "Laravel 12",
      "PHP",
      "React",
      "TypeScript",
      "Tailwind CSS v4",
      "shadcn/ui",
      "PostgreSQL",
      "Laravel Sanctum",
    ],
    features: [
      "Human Resource Information",
      "Manufacturing and Production",
      "Operations and Employee Requests",
      "Purchasing Management",
      "Inventory Management",
      "Transport and Scheduling",
      "Information Dissemination",
      "Client Package Management",
      "Case Management",
      "Analytics and Role-Based Dashboards",
    ],
    links: [
      { label: "Frontend repository", url: "https://github.com/bunokent/restease-frontend/" },
      { label: "Backend repository", url: "https://github.com/bunokent/restease-backend/" },
    ],
    screenshots: [
      {
        src: "/projects/restease/1.png",
        alt: "Restease — St. William Funeral Home landing page",
        caption: "St. William Funeral Home landing page",
      },
      {
        src: "/projects/restease/2.png",
        alt: "Restease — Admin Overview dashboard",
        caption: "Admin Overview dashboard",
      },
      {
        src: "/projects/restease/3.png",
        alt: "Restease — Procurement Overview dashboard",
        caption: "Procurement Overview dashboard",
      },
    ],
    layout: "wide",
  },
  {
    id: "kita",
    title: "KITA",
    category: "web",
    role: "Full-Stack Developer",
    date: "December 2026",
    summary:
      "A responsive school-garden ledger for the Gulayan sa Paaralan Program, bringing vegetable sales, income, expenses, planting progress, and school-year reports into one place.",
    stack: [
      "React 19",
      "TypeScript",
      "React Router",
      "Tailwind CSS 4",
      "TanStack Query",
      "Axios",
      "ASP.NET Core Web API · .NET 10",
      "Entity Framework Core",
      "PostgreSQL",
      "JWT",
    ],
    features: [
      "Track vegetable sales, other income, expenses, and planting progress",
      "Review school-year balances and computed financial summaries",
      "Generate print-ready school reports and spreadsheet exports",
      "Use a responsive interface designed for mobile, tablet, and desktop",
    ],
    links: [
      { label: "Live demo", url: "https://kita.bunokent.site" },
      { label: "Frontend repository", url: "https://github.com/bunokent/kita-frontend" },
      { label: "Backend API repository", url: "https://github.com/bunokent/kita-backend" },
    ],
    screenshots: [
      {
        src: kitaLanding,
        alt: "KITA school garden ledger landing page",
        caption: "KITA garden ledger",
      },
      {
        src: kitaDashboard,
        alt: "KITA dashboard with school-year balance and garden finance summary",
        caption: "School-year dashboard",
      },
      {
        src: kitaReports,
        alt: "KITA print-ready school garden income and expense report",
        caption: "Print-ready reports",
      },
    ],
  },
  {
    id: "pawprint",
    title: "Pawprint",
    category: "web",
    role: "Lead Developer",
    date: "November 2026",
    summary:
      "A public platform for lost-pet alerts, found-pet reports, and adoption posts. People can search listings, view pet locations on a map, and share QR-enabled, print-ready flyers.",
    stack: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "TanStack Query",
      "Axios",
      "Python",
      "Django",
      "Django REST Framework",
      "PostgreSQL",
      "Redis",
      "Celery",
      "Leaflet",
    ],
    features: [
      "Create and manage lost-pet, found-pet, and adoption posts",
      "Generate print-ready flyers with QR codes",
      "Screen pet photos and suggest species, breed, and color",
      "Browse public listings and view pet locations on a map",
    ],
    links: [
      { label: "Repository", url: "https://github.com/bunokent/pawprint" },
    ],
    screenshots: [
      {
        src: pawprintFlyers,
        alt: "PawPrint dashboard with the user's pet flyers",
        caption: "Pet flyers dashboard",
      },
      {
        src: pawprintMap,
        alt: "PawPrint interactive map showing nearby pet listings",
        caption: "Interactive pet map",
      },
      {
        src: pawprintFlyerForm,
        alt: "PawPrint form for creating an adoptable pet flyer",
        caption: "Adoption flyer form",
      },
    ],
  },
  {
    id: "wedsnap",
    title: "WedSnap",
    category: "mobile",
    role: "Developer · 2-person team",
    date: "May 2026",
    summary:
      "WedSnap brings wedding setup and shared event photos into one mobile companion. Couples can create an event, invite guests with a code, and build a shared collection of moments.",
    stack: [
      "React Native",
      "TypeScript",
      "Expo SDK 54",
      "Expo Router",
      "Firebase",
      "Cloudinary",
      "NativeWind",
    ],
    features: [
      "Create a wedding with event details and a shareable invite code",
      "Join an event and manage guest and participant details",
      "Add photos from a device camera or photo library to shared event media",
      "Use Firebase for event data and Cloudinary for uploaded images",
    ],
    links: [
      { label: "Repository", url: "https://github.com/psyche-ee/WedSnap" },
    ],
    screenshots: [
      {
        src: wedsnapAbout,
        alt: "WedSnap introduction screen with a wedding photo-sharing preview",
        caption: "About WedSnap",
      },
      {
        src: wedsnapHome,
        alt: "WedSnap welcome screen with options to join or create a wedding",
        caption: "Join or create a wedding",
      },
      {
        src: wedsnapEvent,
        alt: "WedSnap event screen for uploading and viewing shared wedding photos",
        caption: "Shared event photos",
      },
    ],
    layout: "tall",
  },
  {
    id: "ecoquest",
    title: "Ecoquest",
    category: "web",
    role: "Lead Developer",
    date: "February 2026",
    summary:
      "Built EcoQuest, an interactive mobile-web game teaching environmental conservation via quizzes, mini-games, animal characters, and zone-based progression.",
    stack: ["React", "TypeScript", "Vite", "React Router DOM", "Tailwind CSS"],
    features: [
      "Interactive environmental conservation quizzes",
      "Mini-games",
      "Animal characters",
      "Zone-based progression",
      "Mobile-web responsive gameplay",
    ],
    links: [
      { label: "Live demo", url: "https://ecoquest-vert.vercel.app" },
      { label: "Repository", url: "https://github.com/psyche-ee/ecoquest" },
    ],
    screenshots: [
      {
        src: "/projects/ecoquest/1.png",
        alt: "Ecoquest — Title screen",
        caption: "Title screen",
      },
      {
        src: "/projects/ecoquest/2.png",
        alt: "Ecoquest — Character selection",
        caption: "Character selection",
      },
      {
        src: "/projects/ecoquest/3.png",
        alt: "Ecoquest — EcoQuest Island map",
        caption: "EcoQuest Island map",
      },
    ],
    layout: "tall",
  },
];

export const EDUCATION = {
  degree: "Bachelor of Science in Information Technology",
  university: UNIVERSITY,
  school: "Cebu Technological University (CTU)",
  campus: "Main Campus · Cebu, Philippines",
  status: "Fourth Year",
  summary:
    "Through my Information Technology studies, I have developed foundational knowledge in programming, database management, software development, and information systems. I have applied these concepts through academic projects and collaborative software development activities, particularly in building web applications and management systems.",
  relevantAreas: [
    "Programming and Software Development",
    "Web Application Development",
    "Database Management Systems",
    "System Administration and Maintenance",
    "Cross-Platform Application Development",
    "Object-Oriented Programming",
  ],
};

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  instructor?: string;
  completed: string;
  duration?: string;
  number: string;
  verificationUrl: string;
  image: string;
  imageWidth: number;
  imageHeight: number;
};

export const CERTIFICATES: Certificate[] = [
  {
    id: "udemy-full-stack",
    title: "The Complete Full-Stack Web Development Bootcamp",
    issuer: "Udemy",
    instructor: "Dr. Angela Yu, Developer and Lead Instructor",
    completed: "October 6, 2026",
    duration: "62 total hours",
    number: "UC-7d28c582-f91c-4949-9bc6-4cafd73c7799",
    verificationUrl:
      "https://ude.my/UC-7d28c582-f91c-4949-9bc6-4cafd73c7799",
    image: "/certificates/udemy-full-stack-web-development.jpg",
    imageWidth: 1033,
    imageHeight: 768,
  },
  {
    id: "cisco-intro-cybersecurity",
    title: "Introduction to Cybersecurity",
    issuer: "Cisco Networking Academy",
    completed: "May 10, 2026",
    number: "cc71f923-ccfe-4a1a-9997-e127a4f447e9",
    verificationUrl:
      "https://www.credly.com/badges/4394e63e-dba3-4a0f-aaf4-08c5d2e072c2",
    image: "/certificates/introduction-to-cybersecurity-certificate.jpg",
    imageWidth: 1650,
    imageHeight: 1275,
  },
];
