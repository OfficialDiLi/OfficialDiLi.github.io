export type ProjectFilter = 'ai-nlp' | 'agritech' | 'systems'

export interface ProjectItem {
  id: string
  slug: string
  index: string
  title: string
  category: string
  filter: ProjectFilter
  status: string
  highlight?: boolean
  description: string
  overview: string
  highlights: string[]
  tags: string[]
  repoUrl?: string
  demoUrl?: string
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'dili-ecosystem',
    slug: 'dili-ecosystem',
    index: '01',
    title: 'DiLi — Phygital Living Lab',
    category: 'Systems & AI',
    filter: 'systems',
    status: 'Flagship',
    highlight: true,
    description:
      'An ongoing initiative harmonizing physical living environments with adaptive digital intelligence—spanning smart-home automation, energy awareness, and human-centered software.',
    overview:
      'DiLi explores how embedded sensing, local-first automation, and lightweight AI models can make everyday physical spaces more responsive, energy-conscious, and resilient without sacrificing user privacy or simplicity.',
    highlights: [
      'Modular architecture connecting edge sensors, telemetry pipelines, and web dashboards.',
      'Energy-aware automation routines tailored for intermittent power and bandwidth constraints.',
      'Human-centered interface design unifying physical controls with digital workflows.',
    ],
    tags: ['Python', 'Edge AI', 'IoT', 'TypeScript'],
    repoUrl: 'https://github.com/OfficialDiLi',
  },
  {
    id: 'african-nlp-benchmarks',
    slug: 'african-nlp-benchmarks',
    index: '02',
    title: 'Indigenous Nigerian NLP',
    category: 'AI & NLP',
    filter: 'ai-nlp',
    status: 'Research',
    description:
      'Exploration of tokenization strategies, clean evaluation corpora, and fine-tuned multilingual language models for underrepresented Nigerian and West African languages.',
    overview:
      'Modern language models often underperform on Nigerian and broader African languages due to scarce clean corpora and sub-optimal tokenization. This track investigates data curation, tokenizer fertility, and parameter-efficient fine-tuning to narrow that gap.',
    highlights: [
      'Evaluation of subword tokenization efficiency across low-resource Nigerian languages.',
      'Reproducible LoRA/QLoRA fine-tuning workflows for compact, deployable language models.',
      'Ethical data stewardship and community-grounded benchmark design.',
    ],
    tags: ['PyTorch', 'Transformers', 'NLP', 'Datasets'],
    repoUrl: 'https://github.com/OfficialDiLi',
  },
  {
    id: 'agritech-advisory',
    slug: 'agritech-advisory',
    index: '03',
    title: 'AgriTech Yield & Soil Intelligence',
    category: 'AgriTech',
    filter: 'agritech',
    status: 'Prototype',
    description:
      'Data-driven crop advisory workflows combining weather signals, soil moisture indicators, and lightweight predictive modeling to support smarter farming decisions.',
    overview:
      'Designed around practical West African agricultural constraints, this prototype pairs environmental and soil telemetry with interpretable ML models to surface timely irrigation, planting, and post-harvest guidance.',
    highlights: [
      'Feature pipelines integrating seasonal weather, soil moisture, and crop cycle stages.',
      'Interpretable baseline models optimized for low-compute and offline-tolerant delivery.',
      'Actionable advisory outputs aimed at reducing input waste and post-harvest loss.',
    ],
    tags: ['Scikit-learn', 'Pandas', 'FastAPI', 'Forecasting'],
    repoUrl: 'https://github.com/OfficialDiLi',
  },
  {
    id: 'ml-foundations-notebooks',
    slug: 'ml-foundations-notebooks',
    index: '04',
    title: 'Computational Science & ML Notes',
    category: 'AI & NLP',
    filter: 'ai-nlp',
    status: 'Open Source',
    description:
      'From-scratch implementations of optimization algorithms, neural architectures, and reproducible data science experiments built for open learning across the community.',
    overview:
      'A growing collection of annotated notebooks and reference implementations demystifying the mathematics and engineering behind gradient descent, attention mechanisms, and statistical modeling.',
    highlights: [
      'Clean NumPy and PyTorch implementations written from first principles.',
      'Visualizations of loss landscapes, optimization dynamics, and representation geometry.',
      'Structured as approachable learning material for emerging Nigerian and African builders.',
    ],
    tags: ['NumPy', 'Jupyter', 'Deep Learning', 'Math'],
    repoUrl: 'https://github.com/OfficialDiLi',
  },
]
