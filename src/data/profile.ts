export type MilestoneKind = 'engineering' | 'community' | 'education'

export interface MilestoneItem {
  id: string
  period: string
  title: string
  organization: string
  kind: MilestoneKind
  kindLabel: string
  summary: string
  highlights: string[]
  link?: { label: string; href: string }
  isPlaceholder?: boolean
}

export interface CVProjectSummary {
  index: string
  title: string
  year: string
  role: string
  scope: string
  stack: string[]
  summary: string
  repoUrl: string
  liveUrl?: string
}

export interface SkillGroup {
  category: string
  items: string[]
}

export interface GitHubRepoItem {
  name: string
  htmlUrl: string
  description: string
  language: string | null
  stars: number
  updatedAt: string
}

export interface GitHubProofSnapshot {
  publicRepos: number
  followers: number
  memberSinceYear: number
  profileUrl: string
  recentRepos: GitHubRepoItem[]
}

export const PROFILE = {
  brand: 'OfficialDiLi',
  displayName: 'Yahaya - OfficialDiLi',
  fullName: 'Yahaya Minkail Ibrahim',
  headline: 'Software Engineer, Applied AI Builder & Researcher',
  tagline: 'Building smarter tools for modern society',
  summary:
    'Computational science builder focused on applied AI, offline-first speech systems, African indigenous language NLP, and practical AgriTech tools built under DiLi (Digitalize Life).',
  location: 'Nigeria',
  email: 'minkailibrahimyahaya@gmail.com',
  websiteUrl: 'https://OfficialDiLi.github.io',
  availability: 'Open to research collaborations, internships & software engineering roles',
  socials: [
    { label: 'GitHub', handle: 'github.com/OfficialDiLi', href: 'https://github.com/OfficialDiLi' },
    { label: 'X', handle: '@0fficialDiLi', href: 'https://x.com/0fficialDiLi' },
    {
      label: 'LinkedIn',
      handle: 'linkedin.com/in/yahayadili',
      href: 'https://www.linkedin.com/in/yahayadili',
    },
  ],
} as const

/**
 * Verified public milestones drawn strictly from live GitHub repositories and portfolio history.
 * Entries marked `isPlaceholder: true` let Yahaya drop in exact university dates or prior roles.
 */
export const MILESTONES: MilestoneItem[] = [
  {
    id: 'batu-release',
    period: '2026',
    title: 'Creator & Go Engineer — Batu Offline Speech-to-Text',
    organization: 'Open Source · OfficialDiLi',
    kind: 'engineering',
    kindLabel: 'Engineering',
    summary:
      'Built and shipped a 100% offline cross-platform speech-to-text app in Go with NSGo and Cactus Whistle across Windows, Linux, macOS, Android, and Web.',
    highlights: [
      'Local 8/16/24/32-bit PCM & float WAV downmixing to 16 kHz mono with zero cloud uploads.',
      'Supports 7 languages with live waveform capture, 20-item history, and SHA256-verified releases.',
    ],
    link: { label: 'View Repo', href: 'https://github.com/OfficialDiLi/batu' },
  },
  {
    id: 'nigtica-3mtt',
    period: '2026',
    title: 'Nigerian Voice AI Builder — Nigtica (3MTT)',
    organization: '3MTT Initiative · DiLi',
    kind: 'community',
    kindLabel: 'Community',
    summary:
      'Created an accessible browser TTS/STT platform supporting Yoruba, Igbo, Hausa, Nigerian Pidgin, and English using YarnGPT and Groq Whisper.',
    highlights: [
      'Designed privacy-first architecture with zero server-side audio retention, auth, and hourly rate caps.',
      'Added 16+ live voices and 18-language translation aimed at blind users, students, and builders.',
    ],
    link: { label: 'View Repo', href: 'https://github.com/OfficialDiLi/nigtica_3mtt' },
  },
  {
    id: 'revunion-ai',
    period: '2026',
    title: 'Backend & AI Architect — RevUnion AI Service',
    organization: 'Microservice Architecture',
    kind: 'engineering',
    kindLabel: 'Engineering',
    summary:
      'Architected a decoupled FastAPI microservice routing focused code-explanation tasks across multiple LLM providers via LiteLLM for strict fault isolation.',
    highlights: [
      'Unified routing across HuggingFace, Groq, Together AI, and OpenRouter without vendor lock-in.',
      'Typed versioned HTTPS contracts keeping upstream inference latency off the core backend.',
    ],
    link: { label: 'View Repo', href: 'https://github.com/OfficialDiLi/revunion-ai-service' },
  },
  {
    id: 'farmconnect-dataclean',
    period: '2025 – 2026',
    title: 'Applied ML & Full-Stack Builder — FarmConnect & DataClean Pro',
    organization: 'DiLi · AgriTech & Data Tooling',
    kind: 'engineering',
    kindLabel: 'Engineering',
    summary:
      'Delivered an ML-powered farmer-buyer marketplace with Scikit-Learn KNN recommendations alongside a Streamlit data cleaning co-pilot deployed live.',
    highlights: [
      'FarmConnect pairs role-split Flask dashboards with Open Food Facts nutritional enrichment.',
      'DataClean Pro streamlines profiling, fuzzy deduplication, IQR outlier removal, and undo/redo prep.',
    ],
    link: { label: 'Live Demo', href: 'https://dilidataclean.streamlit.app/' },
  },
  {
    id: 'demacossa-cybertrack',
    period: '2025',
    title: 'Frontend & Security Developer — KIU DEMACOSSA & CyberTrack',
    organization: 'KIU DEMACOSSA · Open Source',
    kind: 'community',
    kindLabel: 'Community',
    summary:
      'Built and deployed the official student society web portal on Vercel and developed CyberTrack, an RBAC Flask platform combining ML checks with VirusTotal.',
    highlights: [
      'Official DEMACOSSA site built with React, TypeScript, Vite, Tailwind CSS, and shadcn-ui.',
      'CyberTrack scans URLs, IPs, domains, and hashes with multi-DB SQLAlchemy ORM and fallback testing.',
    ],
    link: { label: 'Live Portal', href: 'https://official-demacossa.vercel.app' },
  },
  {
    id: 'dili-founded',
    period: '2023 – Present',
    title: 'Founder & Independent Researcher — DiLi (Digitalize Life)',
    organization: 'OfficialDiLi · Nigeria',
    kind: 'engineering',
    kindLabel: 'Engineering',
    summary:
      'Ongoing independent engineering and applied AI research focused on practical tools for farms, homes, classrooms, and underrepresented African languages.',
    highlights: [
      'Over 120 public GitHub repositories exploring Python, Go, TypeScript, ML, and web systems.',
      'Open-source ethos documenting reproducible prototypes and accessible local-first software.',
    ],
    link: { label: 'GitHub Profile', href: 'https://github.com/OfficialDiLi' },
  },
  {
    id: 'education-slot',
    period: 'Add Dates',
    title: 'Undergraduate Studies — Add Degree & Program Title',
    organization: 'Add University / Institution (e.g., KIU)',
    kind: 'education',
    kindLabel: 'Education',
    summary:
      'Placeholder entry ready for your formal degree, expected graduation year, coursework highlights, and academic honors.',
    highlights: [
      'Tip: Edit the Education entry in profile data to include exact dates, degree name, and achievements.',
    ],
    isPlaceholder: true,
  },
]

export const CV_PROJECTS: CVProjectSummary[] = [
  {
    index: '01',
    title: 'Nigtica',
    year: '2026',
    role: 'Creator & Full-Stack AI Engineer',
    scope: 'Nigerian Voice AI Platform',
    stack: ['Python', 'YarnGPT', 'Groq Whisper', 'Gunicorn'],
    summary:
      'Browser TTS/STT for Yoruba, Igbo, Hausa, Nigerian Pidgin, and English with 16+ live voices, 18-language translation, and no-audio-retention privacy.',
    repoUrl: 'https://github.com/OfficialDiLi/nigtica_3mtt',
  },
  {
    index: '02',
    title: 'Batu',
    year: '2026',
    role: 'Creator & Go Engineer',
    scope: 'Offline Cross-Platform App',
    stack: ['Go', 'NSGo', 'Cactus Whistle', 'HTML'],
    summary:
      '100% offline speech-to-text across 7 languages with live mic capture, multi-format WAV resampling to 16 kHz mono, and SHA256-verified releases.',
    repoUrl: 'https://github.com/OfficialDiLi/batu',
    liveUrl: 'https://officialdili.github.io/batu/',
  },
  {
    index: '03',
    title: 'FarmConnect',
    year: '2025 – 2026',
    role: 'Full-Stack & ML Engineer',
    scope: 'Marketplace & Recommender',
    stack: ['Python', 'Flask', 'Scikit-Learn', 'SQLAlchemy', 'SQLite'],
    summary:
      'Dual-sided farmer/buyer marketplace pairing hybrid KNN collaborative + content-based recommendations with Open Food Facts nutrition enrichment.',
    repoUrl: 'https://github.com/OfficialDiLi/FarmConnect',
  },
  {
    index: '04',
    title: 'RevUnion AI Service',
    year: '2026',
    role: 'Backend & AI Architect',
    scope: 'Fault-Isolated Microservice',
    stack: ['Python', 'FastAPI', 'LiteLLM', 'Groq', 'OpenRouter'],
    summary:
      'Standalone FastAPI AI microservice with multi-provider LLM routing so upstream inference latency or outages never block core workflows.',
    repoUrl: 'https://github.com/OfficialDiLi/revunion-ai-service',
  },
  {
    index: '05',
    title: 'DataClean Pro',
    year: '2025',
    role: 'Creator & Data Engineer',
    scope: 'Data Cleaning Co-Pilot',
    stack: ['Python', 'Streamlit', 'Pandas', 'ydata-profiling', 'Scikit-Learn'],
    summary:
      'Interactive workspace for CSV/Excel/ODS ingestion, profiling, fuzzy deduplication, IQR outlier removal, scaling, and undo/redo ML prep.',
    repoUrl: 'https://github.com/OfficialDiLi/DataClean',
    liveUrl: 'https://dilidataclean.streamlit.app/',
  },
  {
    index: '06',
    title: 'CyberTrack',
    year: '2025',
    role: 'Full-Stack Security Developer',
    scope: 'Threat Detection Platform',
    stack: ['Python', 'Flask', 'SQLAlchemy', 'VirusTotal API', 'Tailwind CSS'],
    summary:
      'RBAC Flask dashboard scanning URLs, IPs, domains, and file hashes using ML checks and real-time VirusTotal lookups with fallback simulation.',
    repoUrl: 'https://github.com/OfficialDiLi/CyberTrack',
  },
  {
    index: '07',
    title: 'KIU DEMACOSSA Website',
    year: '2025',
    role: 'Frontend Developer',
    scope: 'Student Society Portal',
    stack: ['TypeScript', 'React', 'Vite', 'Tailwind CSS', 'shadcn-ui'],
    summary:
      'Responsive official portal for the KIU DEMACOSSA student society deployed live on Vercel.',
    repoUrl: 'https://github.com/OfficialDiLi/official-demacossa',
    liveUrl: 'https://official-demacossa.vercel.app',
  },
]

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Languages',
    items: ['Python', 'Go', 'TypeScript', 'JavaScript', 'SQL', 'HTML / CSS'],
  },
  {
    category: 'AI, ML & Data',
    items: [
      'Scikit-Learn',
      'Pandas',
      'XGBoost',
      'YarnGPT',
      'Groq Whisper',
      'LiteLLM',
      'Cactus Whistle',
      'ydata-profiling',
    ],
  },
  {
    category: 'Web & Backend',
    items: [
      'FastAPI',
      'Flask',
      'SQLAlchemy',
      'Streamlit',
      'React',
      'Astro',
      'Vite',
      'Tailwind CSS',
      'Gunicorn',
    ],
  },
  {
    category: 'Systems & Craft',
    items: [
      'NSGo',
      'SQLite / PostgreSQL',
      'REST API Design',
      'RBAC & Security Hygiene',
      'Git & GitHub Actions',
      'Linux & Vercel / Render',
    ],
  },
]

/**
 * Verified snapshot fetched from https://api.github.com/users/OfficialDiLi on 2026-12-26.
 * Displayed immediately with zero flash and refreshed silently in-browser (15-min cache).
 */
export const GITHUB_FALLBACK_SNAPSHOT: GitHubProofSnapshot = {
  publicRepos: 127,
  followers: 50,
  memberSinceYear: 2023,
  profileUrl: 'https://github.com/OfficialDiLi',
  recentRepos: [
    {
      name: 'batu',
      htmlUrl: 'https://github.com/OfficialDiLi/batu',
      description: 'Private, 100% offline on-device speech-to-text built in Go.',
      language: 'Go',
      stars: 0,
      updatedAt: '2026-12-20T10:56:06Z',
    },
    {
      name: 'OfficialDiLi.github.io',
      htmlUrl: 'https://github.com/OfficialDiLi/OfficialDiLi.github.io',
      description: 'Personal portfolio showcasing applied AI, NLP, and systems builds.',
      language: 'TypeScript',
      stars: 6,
      updatedAt: '2026-12-05T23:24:38Z',
    },
    {
      name: 'neuralmygo',
      htmlUrl: 'https://github.com/OfficialDiLi/neuralmygo',
      description: 'Neural network experiments and systems exploration written in Go.',
      language: 'Go',
      stars: 1,
      updatedAt: '2026-12-05T17:06:48Z',
    },
  ],
}
