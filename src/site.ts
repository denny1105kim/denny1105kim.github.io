// Personal info used across the site. Most edits only need this file.
export const SITE = {
  name: 'Denny Kim',
  legalName: 'Jae Hyeon Kim',
  nameKo: '김재현',
  shortName: 'Denny Kim',
  title: 'Denny Kim (Jae Hyeon Kim)',
  headline: 'AI Systems Engineer · On-Device AI / AI Platform',
  role: 'Software Engineer (AI Optimized Engineer)',
  tagline: 'I make AI run on real hardware, from NPU & Jetson inference to GPU training platforms.',
  company: 'CoAsia',
  companyUrl: 'https://www.coasia.com',
  degree: 'M.S. in Artificial Intelligence',
  school: 'Ajou University',
  schoolUrl: 'https://www.ajou.ac.kr',
  degreeNote: 'expected Feb 2027',
  location: 'Hwaseong, South Korea',
  description:
    'AI systems engineer: board bring-up and device drivers, on-device inference optimization, GPU training platforms, and local LLM & RAG research.',
  avatar: '/avatar.jpg',
};

// Leave a value empty ('') to hide it.
export const SOCIALS = {
  email: 'denny1105kim@gmail.com',
  github: 'https://github.com/denny1105kim',
  linkedin: 'https://www.linkedin.com/in/jae-hyeon-kim-60851123b/',
  resume: '/resume.pdf', // e.g. '/resume.pdf' (put the PDF in /public)
  portfolio: '/portfolio.pdf', // e.g. '/portfolio.pdf'
};

export const EXPERIENCE = [
  {
    period: '2023.02 — Present',
    org: 'CoAsia',
    team: 'Solution Development Team',
    title: 'Software Engineer (AI Optimized Engineer)',
    items: [
      { period: '2026 —', text: 'Face & hand perception on Jetson: model training, pruning, TensorRT, Vulkan' },
      { period: '2025 —', text: 'GPU training & LLM platform on Kubernetes · KubeRay (3 DGX + 4 Jetson), with a shared job-submission module for the team' },
      { period: '2026', text: 'Single sign-on across five internal collaboration tools' },
      { period: '2025 – 26', text: 'NPU inference apps on Exynos Auto V920 (ENN SDK, Linux · Android)' },
      { period: '2023 – 25', text: 'Full board porting: U-Boot, Linux kernel and Device Tree bring-up, device driver development and validation' },
      { period: '', text: 'Yocto BSP images and ROS 2 integration for a robot controller' },
    ],
  },
  {
    period: '2021.04 — 2022.05',
    org: 'KCTECH',
    team: 'Cleaning Mass-Production Engineering Team',
    title: 'Customer Engineer',
    items: [
      { text: 'Set-up and mass-production support for semiconductor wet-cleaning equipment' },
    ],
  },
];

export const PUBLICATION = {
  title: 'Comparing Local LLM and RAG Retrieval Combinations in Closed Networks',
  subtitle: 'Diagnosing embedded software build and runtime errors without sending code outside',
  venue: 'M.S. Thesis · Ajou University · Advisor: Prof. Jaeyoung Choi',
  status: 'Expected Feb 2027',
  stats: [
    { value: '7,150', label: 'solved cases, from 1.59M public posts' },
    { value: '13', label: 'local LLMs, 3B to 8B' },
    { value: '2', label: 'devices: CPU laptop, GPU workstation' },
  ],
  findings: [
    'When a solved case exists, retrieval lifts success to about 90%.',
    'For errors never seen before, it lifts success from about 23% to 32–34%.',
    'Retrieval adds under 3% to response time. The model and the device decide the rest.',
  ],
  significance: [
    'Gives teams that cannot use cloud AI a measured basis for choosing a model and retrieval setup per device.',
    'Separates reusing a known fix from reasoning about a new error, which a single accuracy score hides.',
    'The question set and grading procedure can be reused to compare future models.',
  ],
};

export const SKILLS = [
  { group: 'Languages', items: ['C', 'C++', 'Python'] },
  { group: 'Embedded Linux', items: ['Yocto', 'U-Boot', 'Linux Kernel', 'Device Tree', 'ROS 2'] },
  { group: 'Edge AI', items: ['NPU', 'TensorRT', 'ONNX', 'INT8 · Pruning', 'Vulkan'] },
  { group: 'ML Infra', items: ['Kubernetes', 'KubeRay · Ray Train', 'MLflow', 'Prometheus · Grafana', 'ArgoCD'] },
  { group: 'LLM / RAG', items: ['Hybrid RAG (FAISS + BM25)', 'llama.cpp · Ollama', 'LoRA', 'pgvector', 'LLM evaluation', 'Claude Code · MCP'] },
  { group: 'Dev Infra', items: ['Docker', 'Gerrit', 'Jenkins', 'Artifactory'] },
];

export const EDUCATION = [
  {
    period: '2024.03 — 2027.02',
    title: 'M.S. in Artificial Intelligence (expected)',
    org: 'Ajou University, Graduate School of ICT',
  },
  {
    period: '2012.03 — 2020.08',
    title: 'B.S. in Materials Science and Engineering',
    org: 'Jeonbuk National University',
  },
];
