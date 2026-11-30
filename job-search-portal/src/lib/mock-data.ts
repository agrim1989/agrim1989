'use client'

import { ParsedResumeContent, ATSScore, AISuggestion, ExperienceEntry, SkillCategory, Resume } from '@/types'

// ============================================
// SINGLE SOURCE OF TRUTH FOR MOCK DATA
// ============================================

export const MOCK_RESUME_CONTENT: ParsedResumeContent = {
  basics: {
    name: 'Agrim Sharma',
    email: 'agrim.sharma@outlook.com',
    phone: '+91-88006-73006',
    location: 'Gurgaon, India',
    linkedin: 'linkedin.com/in/agrimsharma',
    github: 'github.com/agrimsharma',
    portfolio: '',
    summary: 'Senior Engineering Leader with 15+ years of experience in Python, AWS, Kubernetes, GenAI/RAG, and Platform Engineering. Proven track record of leading 10-20 person teams, architecting scalable microservices, and delivering ML-powered products.',
  },
  experience: [
    {
      id: 'exp_1',
      title: 'Software Engineering Manager | Python Architect & Lead',
      company: 'Capgemini - SurgeryView.ai',
      location: 'Gurgaon, India',
      start_date: '2023-09',
      end_date: 'present',
      current: true,
      highlights: [
        'Leads 10-person cross-functional team; owns backend architecture, ML inference platform, and GenAI/RAG products',
        'Architected Python microservices (FastAPI, Flask, Django) on AWS ECS/Fargate, decomposing 3 legacy monoliths — increased backend throughput 40%, reduced downtime 25%',
        'Deployed ResNet-50 + MSTCN surgical-phase model to AWS SageMaker via BentoML/Terraform — cut model processing 40min → 6min (87%)',
        'Designed production RAG pipeline (LangChain, GPT-4, Gemini, Hugging Face, FAISS) — serves 10K+ daily queries at sub-2s P99 latency',
        'Orchestrated LLM agent workflow for client onboarding — reduced project inception time ~40%',
      ],
      technologies: ['Python', 'FastAPI', 'AWS', 'SageMaker', 'Terraform', 'Docker', 'LangChain', 'GenAI', 'RAG'],
    },
    {
      id: 'exp_2',
      title: 'Senior Consultant – Python Backend',
      company: 'Capgemini',
      location: 'Gurugram, India',
      start_date: '2019-05',
      end_date: '2023-09',
      current: false,
      highlights: [
        'Tech lead for 12-person team; owned backend modernization for AT&T and internal platforms',
        'Decomposed 400K-LOC Python monolith into 12 microservices — reduced infra costs 20%, improved release velocity 25%',
        'Built natural-language-to-SQL analytics assistant (Python, LangChain) — cut analyst data-retrieval from minutes to <5 sec',
        'Designed Kafka + Celery messaging backbone — increased async throughput 60% with zero-message-loss SLA',
      ],
      technologies: ['Python', 'Kafka', 'Celery', 'PostgreSQL', 'LangChain', 'Microservices'],
    },
  ],
  education: [
    {
      id: 'edu_1',
      degree: 'B.E. Computer Science and Engineering',
      school: 'PDM College of Engineering',
      location: 'Bahadurgarh, Haryana, India',
      graduation_date: '2010-03',
      relevant_coursework: ['Data Structures', 'Algorithms', 'Database Systems', 'Operating Systems', 'Computer Networks', 'Software Engineering'],
    },
  ],
  skills: [
    { category: 'Languages', skills: ['Python', 'SQL', 'Bash/Shell', 'JavaScript/TypeScript', 'Go'] },
    { category: 'Frameworks', skills: ['Django/DRF', 'Flask', 'FastAPI', 'Celery', 'SQLAlchemy', 'Pydantic', 'LangChain'] },
    { category: 'Cloud & AWS', skills: ['ECS/Fargate', 'Lambda', 'SageMaker', 'S3', 'API Gateway', 'IAM', 'CloudWatch', 'EventBridge', 'Step Functions'] },
    { category: 'Infrastructure', skills: ['Terraform', 'Docker', 'Kubernetes (EKS)', 'Linux', 'GitHub Actions', 'Jenkins', 'ArgoCD', 'GitOps'] },
    { category: 'Data & Messaging', skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Apache Kafka', 'OpenTelemetry', 'Datadog'] },
    { category: 'GenAI/MLOps', skills: ['RAG Pipelines', 'LangChain', 'MCP', 'Multi-Agent LLM Orchestration', 'FAISS', 'ChromaDB', 'Pinecone', 'OpenAI/Gemini/Claude APIs'] },
    { category: 'Architecture', skills: ['System Design', 'Microservices', 'Event-Driven Architecture', 'Monolith Decomposition', 'REST/gRPC API Design', 'Platform Engineering', 'Developer Experience (DevEx)'] },
    { category: 'Leadership', skills: ['Team Management (10-20)', 'Hiring/Interviewing', 'Mentoring/Coaching', 'Technical Strategy', 'Roadmap Ownership'] },
  ],
  projects: [
    {
      id: 'proj_1',
      name: 'SurgeryView.ai — Surgical Video Intelligence & Processing Platform',
      description: 'End-to-end surgical video processing and ML inference platform',
      technologies: ['Python', 'PyTorch', 'ResNet-50', 'MSTCN', 'FFmpeg', 'OpenCV', 'BentoML', 'AWS SageMaker', 'Lambda', 'Fargate', 'S3', 'Docker', 'Terraform'],
      highlights: [
        'Restructured video/ML workflow — 2GB video: 2hr → 30min (75% faster)',
        'Replaced MoviePy with FFmpeg for post-segmentation editing/blurring — completed in 15–20min',
        'Implemented FFmpeg-native smart-cut processing — non-PII segments stream-copied',
      ],
    },
    {
      id: 'proj_2',
      name: 'Multimodal Video Chatbot — RAG + LangChain',
      description: 'AI assistant indexing video content for semantic search',
      technologies: ['Python', 'LangChain', 'FAISS', 'Vector DBs', 'Embeddings', 'AWS S3', 'Lambda'],
      highlights: ['Built end-to-end assistant indexing video content — reduced content-search time 70%'],
    },
    {
      id: 'proj_3',
      name: 'Git-Jira MCP Server',
      description: 'Custom MCP server enabling AI to query tickets, create/link Jira tickets to PRs',
      technologies: ['MCP', 'GitHub/Jira REST APIs', 'Python', 'AWS Lambda', 'API Gateway', 'CloudWatch'],
      highlights: ['Designed/deployed custom MCP server — active production use'],
    },
  ],
  certifications: [
    { id: 'cert_1', name: 'AWS Partner: Generative AI Essentials (Business)', issuer: 'AWS', year: 2024 },
    { id: 'cert_2', name: 'AWS Certified: Serverless Applications', issuer: 'AWS', year: 2024 },
    { id: 'cert_3', name: 'AWS Cloud Foundations', issuer: 'AWS', year: 2024 },
    { id: 'cert_4', name: 'Machine Learning with Python – Honors', issuer: 'DeepLearning.AI / Coursera', year: 2023 },
    { id: 'cert_5', name: 'Advanced Learning Algorithms', issuer: 'DeepLearning.AI / Coursera', year: 2023 },
  ],
}

export const MOCK_ATS_SCORE: ATSScore = {
  overall: 82,
  sections: {
    format: 90,
    keywords: 75,
    structure: 85,
    readability: 88,
    contact: 85,
  },
  keyword_analysis: {
    found: ['Python', 'AWS', 'Kubernetes', 'Microservices', 'System Design', 'Leadership', 'GenAI', 'RAG', 'LangChain', 'Terraform', 'Docker', 'CI/CD', 'PostgreSQL', 'Kafka'],
    missing: ['React', 'TypeScript', 'GraphQL', 'gRPC', 'Helm', 'Istio', 'Prometheus', 'Grafana'],
    density: 12.5,
  },
  issues: [
    { type: 'warning', section: 'Contact', message: 'Portfolio URL missing', suggestion: 'Add portfolio URL to showcase projects' },
    { type: 'info', section: 'Skills', message: 'Consider adding frontend skills', suggestion: 'Add React, TypeScript, GraphQL for full-stack roles' },
  ],
}

export const MOCK_AI_SUGGESTIONS: AISuggestion[] = [
  {
    id: 'ai_1',
    type: 'improve',
    section: 'Summary',
    original: 'Senior Engineering Leader with 15+ years...',
    suggested: 'Senior Engineering Leader with 15+ years building scalable Python/AWS platforms and GenAI products. Led 20+ person teams, architected microservices handling 10K+ req/s, deployed ML models at scale (SageMaker, BentoML). Expert in RAG pipelines, LLM orchestration (LangChain, MCP), and platform engineering. Seeking Staff/Principal Engineer or Engineering Manager role.',
    reason: 'More specific metrics and keywords for ATS matching',
    priority: 'high',
    applied: false,
  },
  {
    id: 'ai_2',
    type: 'keyword',
    section: 'Experience',
    original: 'Architected Python microservices on AWS ECS/Fargate',
    suggested: 'Architected Python microservices (FastAPI, Flask) on AWS ECS/Fargate with Terraform IaC, implementing CI/CD pipelines (GitHub Actions) and observability (Datadog, CloudWatch)',
    reason: 'Add missing keywords: Terraform, CI/CD, GitHub Actions, Datadog, observability',
    priority: 'high',
    applied: false,
  },
  {
    id: 'ai_3',
    type: 'add',
    section: 'Skills',
    original: '',
    suggested: 'Add: GraphQL, gRPC, Helm, Istio, Prometheus, Grafana, ArgoCD, GitOps, Feature Flags, Chaos Engineering',
    reason: 'Platform Engineering roles require these infrastructure skills',
    priority: 'medium',
    applied: false,
  },
  {
    id: 'ai_4',
    type: 'improve',
    section: 'Projects',
    original: 'SurgeryView.ai — Surgical Video Intelligence Platform',
    suggested: 'SurgeryView.ai — Surgical Video Intelligence Platform: Built end-to-end ML platform processing 2GB surgical videos (ResNet-50 + MSTCN) on AWS SageMaker. Reduced inference 40min→6min via BentoML optimization. Implemented RAG pipeline (LangChain, FAISS) for 10K daily queries at sub-2s P99. Terraform/IaC for full infrastructure.',
    reason: 'Quantify impact with metrics, add missing keywords',
    priority: 'high',
    applied: false,
  },
  {
    id: 'ai_5',
    type: 'reformat',
    section: 'Experience',
    original: 'Bullet points with mixed formatting',
    suggested: 'Use consistent STAR format: Situation → Task → Action → Result. Start each bullet with strong action verb. Include metrics in every bullet.',
    reason: 'Improve readability and ATS parsing',
    priority: 'medium',
    applied: false,
  },
]

// Agent-specific suggestions
export const AGENT_SUGGESTIONS: Record<string, AISuggestion[]> = {
  ats_optimizer: [
    { id: `ats_${Date.now()}_1`, type: 'keyword', section: 'Skills', original: '', suggested: 'Add: GraphQL, gRPC, Helm, Istio, Prometheus, Grafana', reason: 'High-demand platform engineering keywords missing', priority: 'high', applied: false },
    { id: `ats_${Date.now()}_2`, type: 'improve', section: 'Format', original: 'Current format', suggested: 'Use standard section headers, consistent date format, bullet points', reason: 'ATS prefers standard formatting', priority: 'high', applied: false },
  ],
  content_enhancer: [
    { id: `ce_${Date.now()}_1`, type: 'improve', section: 'Experience', original: 'Led team of 10 engineers', suggested: 'Led 10-person cross-functional engineering team (5 backend, 3 ML, 2 frontend)', reason: 'Add specificity and team composition', priority: 'high', applied: false },
    { id: `ce_${Date.now()}_2`, type: 'improve', section: 'Experience', original: 'Improved performance', suggested: 'Reduced API latency 40% (200ms→120ms P99) via caching and query optimization', reason: 'Quantify results with metrics', priority: 'high', applied: false },
  ],
  keyword_injector: [
    { id: `ki_${Date.now()}_1`, type: 'keyword', section: 'Skills', original: '', suggested: 'Kubernetes, Terraform, CI/CD, GitOps, ArgoCD, Prometheus, Grafana', reason: 'Top 10 missing keywords from target job descriptions', priority: 'high', applied: false },
  ],
  format_fixer: [
    { id: `ff_${Date.now()}_1`, type: 'reformat', section: 'Structure', original: 'Mixed bullet styles', suggested: 'Standardize all bullets: Action verb + context + metric + technology', reason: 'Consistent STAR format improves readability', priority: 'medium', applied: false },
  ],
  role_tailorer: [
    { id: `rt_${Date.now()}_1`, type: 'improve', section: 'Summary', original: '', suggested: 'Staff/Principal Engineer summary emphasizing technical leadership, architecture, and platform impact', reason: 'Tailored for Staff+ individual contributor roles', priority: 'high', applied: false },
  ],
}

// ============================================
// MOCK JOBS FOR JOB SEARCH
// ============================================

export interface MockJob {
  id: string
  title: string
  company: string
  location: string
  type: string
  salary_min?: number
  salary_max?: number
  description: string
  requirements: string[]
  posted_date: string
  source: string
  url: string
  match_score: number
  skills_match: { matched: string[]; missing: string[] }
}

export const MOCK_JOBS: MockJob[] = [
  {
    id: 'job_1',
    title: 'Staff Software Engineer - Platform',
    company: 'Stripe',
    location: 'San Francisco, CA (Remote)',
    type: 'Full-time',
    salary_min: 200000,
    salary_max: 300000,
    description: 'Build and scale the platform infrastructure that powers Stripe. Work on Kubernetes, service mesh, and developer experience.',
    requirements: ['Kubernetes', 'Go', 'AWS', 'Terraform', 'Service Mesh', 'CI/CD'],
    posted_date: '2024-01-15',
    source: 'LinkedIn',
    url: 'https://stripe.com/jobs/staff-platform',
    match_score: 92,
    skills_match: { matched: ['Kubernetes', 'AWS', 'Terraform', 'Go', 'CI/CD'], missing: ['Service Mesh', 'Istio'] },
  },
  {
    id: 'job_2',
    title: 'Principal Engineer - AI/ML Platform',
    company: 'Databricks',
    location: 'Seattle, WA (Hybrid)',
    type: 'Full-time',
    salary_min: 220000,
    salary_max: 350000,
    description: 'Lead the ML platform team building tools for LLM training, fine-tuning, and deployment at scale.',
    requirements: ['Python', 'PyTorch', 'Kubernetes', 'MLOps', 'LLM', 'Distributed Training'],
    posted_date: '2024-01-14',
    source: 'Company Career Page',
    url: 'https://databricks.com/careers/principal-ml-platform',
    match_score: 88,
    skills_match: { matched: ['Python', 'Kubernetes', 'PyTorch', 'MLOps'], missing: ['LLM Fine-tuning', 'Distributed Training'] },
  },
  {
    id: 'job_3',
    title: 'Engineering Manager - Platform',
    company: 'Vercel',
    location: 'Remote (US)',
    type: 'Full-time',
    salary_min: 180000,
    salary_max: 250000,
    description: 'Manage the platform engineering team building next-gen developer tools and infrastructure.',
    requirements: ['Leadership', 'Kubernetes', 'AWS', 'TypeScript', 'Developer Experience', 'Platform Engineering'],
    posted_date: '2024-01-13',
    source: 'Wellfound',
    url: 'https://vercel.com/careers/eng-manager-platform',
    match_score: 85,
    skills_match: { matched: ['Leadership', 'Kubernetes', 'AWS', 'Platform Engineering'], missing: ['TypeScript', 'Developer Experience'] },
  },
  {
    id: 'job_4',
    title: 'Senior Staff Engineer - Infrastructure',
    company: 'Airbnb',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salary_min: 250000,
    salary_max: 400000,
    description: 'Design and build infrastructure systems that scale to millions of users.',
    requirements: ['Kubernetes', 'Java', 'AWS', 'Service Mesh', 'Observability', 'Capacity Planning'],
    posted_date: '2024-01-12',
    source: 'LinkedIn',
    url: 'https://airbnb.com/careers/staff-infra',
    match_score: 78,
    skills_match: { matched: ['Kubernetes', 'AWS', 'Observability'], missing: ['Java', 'Service Mesh', 'Capacity Planning'] },
  },
  {
    id: 'job_5',
    title: 'Platform Engineer - AI Infrastructure',
    company: 'Anthropic',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salary_min: 200000,
    salary_max: 320000,
    description: 'Build infrastructure for training and serving large language models.',
    requirements: ['Python', 'Kubernetes', 'AWS', 'PyTorch', 'Distributed Systems', 'GPU Clusters'],
    posted_date: '2024-01-11',
    source: 'Company Career Page',
    url: 'https://anthropic.com/careers/platform-ai-infra',
    match_score: 82,
    skills_match: { matched: ['Python', 'Kubernetes', 'AWS', 'PyTorch'], missing: ['Distributed Systems', 'GPU Clusters'] },
  },
  {
    id: 'job_6',
    title: 'Director of Platform Engineering',
    company: 'Coinbase',
    location: 'Remote (US)',
    type: 'Full-time',
    salary_min: 280000,
    salary_max: 450000,
    description: 'Lead platform engineering organization building crypto infrastructure at scale.',
    requirements: ['Leadership', 'Kubernetes', 'AWS', 'Go', 'Security', 'Blockchain', 'Compliance'],
    posted_date: '2024-01-10',
    source: 'Wellfound',
    url: 'https://coinbase.com/careers/director-platform',
    match_score: 75,
    skills_match: { matched: ['Leadership', 'Kubernetes', 'AWS', 'Go'], missing: ['Security', 'Blockchain', 'Compliance'] },
  },
  {
    id: 'job_7',
    title: 'Staff Engineer - Developer Platform',
    company: 'GitHub',
    location: 'Remote (US)',
    type: 'Full-time',
    salary_min: 190000,
    salary_max: 280000,
    description: 'Build the platform that powers GitHub Actions, Codespaces, and developer tooling.',
    requirements: ['Ruby', 'Go', 'Kubernetes', 'AWS', 'CI/CD', 'Developer Experience'],
    posted_date: '2024-01-09',
    source: 'LinkedIn',
    url: 'https://github.com/careers/staff-dev-platform',
    match_score: 72,
    skills_match: { matched: ['Kubernetes', 'AWS', 'CI/CD'], missing: ['Ruby', 'Go', 'Developer Experience'] },
  },
  {
    id: 'job_8',
    title: 'Principal Engineer - Cloud Infrastructure',
    company: 'Snowflake',
    location: 'Bozeman, MT (Remote)',
    type: 'Full-time',
    salary_min: 230000,
    salary_max: 380000,
    description: 'Build cloud-native data platform infrastructure.',
    requirements: ['Go', 'Kubernetes', 'AWS', 'Distributed Systems', 'Data Engineering', 'Rust'],
    posted_date: '2024-01-08',
    source: 'Company Career Page',
    url: 'https://snowflake.com/careers/principal-cloud-infra',
    match_score: 68,
    skills_match: { matched: ['Kubernetes', 'AWS', 'Distributed Systems'], missing: ['Go', 'Data Engineering', 'Rust'] },
  },
]

// ============================================
// UTILITY FUNCTIONS
// ============================================

export function calculateMatchScore(resumeContent: ParsedResumeContent, job: MockJob): number {
  const resumeSkills = resumeContent.skills?.flatMap((s: SkillCategory) => s.skills) || []
  const resumeTech = resumeContent.experience?.flatMap((e: ExperienceEntry) => e.technologies) || []
  const allResumeSkills = [...new Set([...resumeSkills, ...resumeTech])].map((s: string) => s.toLowerCase())

  const jobReqs = job.requirements.map(r => r.toLowerCase())
  const matched = jobReqs.filter(req => allResumeSkills.some(rs => rs.includes(req) || req.includes(rs)))
  const baseScore = (matched.length / jobReqs.length) * 100

  // Boost for title keywords
  const titleKeywords = ['platform', 'engineer', 'staff', 'principal', 'manager', 'infrastructure', 'ai', 'ml']
  const resumeText = JSON.stringify(resumeContent).toLowerCase()
  const titleBoost = titleKeywords.filter(k => resumeText.includes(k)).length * 2

  return Math.min(Math.round(baseScore + titleBoost), 100)
}

export function formatTotalCompensation(offer: Record<string, number>): number {
  return (offer.base || 0) + (offer.bonus || 0) / 100 * (offer.base || 0) + (offer.equity || 0) + (offer.signing || 0) + (offer.benefits || 0)
}

// Market data for negotiation
export function getMarketData(yearsExp: number) {
  return {
    base: 190000 + yearsExp * 5000,
    bonus: 15 + Math.min(yearsExp, 5),
    equity: 80000 + yearsExp * 10000,
    signing: 30000 + yearsExp * 5000,
    benefits: 25000,
  }
}

// ============================================
// MOCK FUNCTIONS FOR WORKFLOW COMPONENTS
// ============================================

/**
 * Mock function to parse resume from uploaded file
 * Returns standardized ParsedResumeContent
 */
export function mockParseResume(_file: File): ParsedResumeContent {
  return MOCK_RESUME_CONTENT
}

/**
 * Mock function to calculate ATS score from resume content
 */
export function mockCalculateATS(_content?: ParsedResumeContent): ATSScore {
  return MOCK_ATS_SCORE
}

/**
 * Mock function to generate AI suggestions from resume content
 */
export function mockGenerateSuggestions(_content?: ParsedResumeContent): AISuggestion[] {
  return MOCK_AI_SUGGESTIONS
}

/**
 * Create a complete mock Resume object from a file
 */
export function createMockResumeFromFile(file: File): Resume {
  const now = new Date().toISOString()
  return {
    id: `resume_${Date.now()}`,
    name: file.name.replace(/\.[^/.]+$/, ''),
    version: '1.0',
    file_name: file.name,
    file_size: file.size,
    file_type: file.name.endsWith('.pdf') ? 'pdf' : file.name.endsWith('.docx') ? 'docx' : 'txt',
    uploaded_at: now,
    parsed_content: mockParseResume(file),
    ats_score: mockCalculateATS(),
    ai_suggestions: mockGenerateSuggestions(),
    is_active: true,
  }
}

/**
 * Increment version string (e.g., "1.0" -> "1.1", "1.9" -> "1.10")
 */
export function incrementVersion(version: string): string {
  const parts = version.split('.').map(Number)
  parts[parts.length - 1]++
  return parts.join('.')
}