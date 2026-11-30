import * as fs from 'fs'
import * as path from 'path'
import {
  Profile,
  MatchedJobs,
  Application,
  Analytics,
  InterviewPrep,
  PipelineSummary,
  Job,
  Resume,
  ParsedResumeContent,
  ATSScore,
  AISuggestion,
} from '@/types'

const JOB_SEARCH_DIR = path.join(process.cwd(), '..', '.job-search')

function readJson<T>(filePath: string): T | null {
  try {
    const fullPath = path.join(JOB_SEARCH_DIR, filePath)
    if (!fs.existsSync(fullPath)) return null
    const content = fs.readFileSync(fullPath, 'utf-8')
    return JSON.parse(content) as T
  } catch {
    return null
  }
}

function readMarkdown(filePath: string): string | null {
  try {
    const fullPath = path.join(JOB_SEARCH_DIR, filePath)
    if (!fs.existsSync(fullPath)) return null
    return fs.readFileSync(fullPath, 'utf-8')
  } catch {
    return null
  }
}

export function getProfile(): Profile | null {
  const raw = readJson<any>('profile.json')
  if (!raw) return null

  // Transform stored profile format to portal Profile type
  const personal = raw.personal || {}
  const targetRole = raw.target_role || {}
  const skills = raw.skills || {}
  const experience = raw.experience || {}
  const searchParams = raw.search_parameters || {}
  const appPrefs = raw.application_preferences || {}

  return {
    basics: {
      name: personal.name || '',
      email: personal.email || '',
      phone: personal.phone || '',
      location: personal.location || '',
      linkedin: personal.linkedin || '',
      github: personal.github || '',
      portfolio: '',
    },
    title: targetRole.titles?.[0] || experience.current_role?.title || '',
    years_experience: experience.total_years || 0,
    skills: {
      languages: skills.technical?.languages || [],
      frameworks: skills.technical?.frameworks || [],
      cloud: skills.technical?.cloud_aws || [],
      databases: skills.technical?.data_messaging || [],
      tools: skills.technical?.infrastructure || [],
      domains: skills.technical?.architecture || [],
      leadership: skills.leadership?.team_management || [],
      ai_ml: skills.technical?.genai_mlops || [],
    },
    preferences: {
      locations: targetRole.locations || [],
      remote_ok: targetRole.remote_preference === 'remote_first' || targetRole.remote_preference === 'remote_ok',
      hybrid_ok: targetRole.remote_preference === 'hybrid_ok',
      min_salary: targetRole.min_base_salary_usd || 0,
      visa_sponsorship_needed: personal.work_authorization !== 'US' && personal.work_authorization !== 'USA',
      company_stage: targetRole.company_stage?.map((s: string) => s.replace('-', '').toLowerCase()) || [],
      industries: targetRole.industries || [],
      role_types: targetRole.titles?.map((t: string) => t.toLowerCase().replace(' ', '-')) || [],
      avoid: targetRole.exclude_industries || [],
    },
    resume_highlights: experience.current_role?.highlights?.slice(0, 5) || [],
  }
}

export function getMatchedJobs(): MatchedJobs | null {
  const raw = readJson<any>('search-results.json')
  if (!raw || !raw.jobs) return null

  // Transform search results to MatchedJobs format
  const jobs: Job[] = raw.jobs.map((j: any, idx: number) => ({
    id: j.id || `job_${idx}`,
    title: j.title || '',
    company: j.company || '',
    location: j.location || '',
    type: j.employment_type || 'Full-time',
    posted: j.posted_date || '',
    score: j.skills_match?.match_score || 0,
    tier: calculateTier(j.skills_match?.match_score || 0),
    source: j.source || '',
    url: j.source_url || j.apply_url || '',
    salary_min: j.salary?.min || undefined,
    salary_max: j.salary?.max || undefined,
    salary_currency: j.salary?.currency || 'USD',
    description: j.description,
    requirements: j.requirements,
    skills: j.skills_match?.matched_keywords,
    remote: j.location?.toLowerCase().includes('remote') || false,
    company_size: j.company_info?.size,
    industry: j.company_info?.industry,
    matched_skills: j.skills_match?.matched_keywords,
    missing_skills: j.skills_match?.excluded_keywords_found?.filter((k: string) => !k.startsWith('!')) || [],
    experience_gap: '',
  }))

  // Sort by score descending
  jobs.sort((a, b) => b.score - a.score)

  // Group by tier
  const tiers = {
    tier1: jobs.filter(j => j.tier === 1),
    tier2: jobs.filter(j => j.tier === 2),
    tier3: jobs.filter(j => j.tier === 3),
    tier4: jobs.filter(j => j.tier === 4),
  }

  // Calculate skill gaps
  const allMissingSkills: Record<string, number> = {}
  jobs.forEach(job => {
    job.missing_skills?.forEach(skill => {
      allMissingSkills[skill] = (allMissingSkills[skill] || 0) + 1
    })
  })
  const top_skill_gaps = Object.entries(allMissingSkills)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([skill, count]) => ({ skill, count }))

  return {
    total: jobs.length,
    tiers,
    summary: {
      tier1_count: tiers.tier1.length,
      tier2_count: tiers.tier2.length,
      tier3_count: tiers.tier3.length,
      tier4_count: tiers.tier4.length,
      top_skill_gaps,
      salary_alignment: jobs.filter(j => j.salary_min && j.salary_min >= 180000).length / jobs.length * 100 || 0,
      remote_friendly: jobs.filter(j => j.remote).length / jobs.length * 100 || 0,
    },
    search_metadata: {
      queries_executed: raw.search_metadata?.queries_executed || 0,
      time_taken: '0s',
      sources_searched: raw.search_metadata?.sources_searched?.map((s: string) => ({ source: s, count: jobs.filter(j => j.source.toLowerCase() === s.toLowerCase()).length })) || [],
      deduplication: { removed: 0, merged: 0 },
    },
  }
}

export function calculateTier(score: number): number {
  if (score >= 80) return 1
  if (score >= 60) return 2
  if (score >= 40) return 3
  return 4
}

export function getApplications(): Application[] {
  const data = readJson<{ applications: Application[] }>('applications.json')
  return data?.applications || []
}

export function getAnalytics(): Analytics | null {
  return readJson<Analytics>('analytics/latest.json')
}

export function getInterviewPrep(company: string): InterviewPrep | null {
  return readJson<InterviewPrep>(`interview-prep/${company.toLowerCase()}.json`)
}

export function getAllInterviewPreps(): InterviewPrep[] {
  const prepDir = path.join(JOB_SEARCH_DIR, 'interview-prep')
  if (!fs.existsSync(prepDir)) return []

  const files = fs.readdirSync(prepDir).filter(f => f.endsWith('.json'))
  return files.map(f => readJson<InterviewPrep>(`interview-prep/${f}`)).filter(Boolean) as InterviewPrep[]
}

export function getPipelineSummary(): PipelineSummary {
  const applications = getApplications()

  const counts = {
    applied: 0,
    screening: 0,
    technical: 0,
    onsite: 0,
    offer: 0,
  }

  applications.forEach(app => {
    if (app.status in counts) {
      counts[app.status as keyof typeof counts]++
    }
  })

  const actionItems = generateActionItems(applications)

  return {
    ...counts,
    total: applications.length,
    action_items: actionItems,
  }
}

function generateActionItems(applications: Application[]): PipelineSummary['action_items'] {
  const items: PipelineSummary['action_items'] = []
  const now = new Date()

  applications.forEach(app => {
    app.follow_ups.forEach(fu => {
      if (fu.due && !fu.sent) {
        const dueDate = new Date(fu.due)
        if (dueDate <= now) {
          items.push({
            type: 'followup',
            title: `Follow up: ${fu.type.replace('_', ' ')}`,
            due: fu.due,
            application_id: app.application_id,
            company: app.job.company,
          })
        }
      }
    })

    app.interviews.forEach(iv => {
      if (iv.status === 'scheduled') {
        const interviewDate = new Date(iv.date)
        const diffDays = Math.ceil((interviewDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        if (diffDays <= 3) {
          items.push({
            type: 'prepare',
            title: `Prepare for ${iv.type} interview`,
            due: iv.date,
            application_id: app.application_id,
            company: app.job.company,
          })
        }
      }
    })

    app.interviews.forEach(iv => {
      if (iv.status === 'completed' && !app.follow_ups.find(f => f.type === 'thank_you' && f.recipient === iv.interviewer)) {
        const interviewDate = new Date(iv.date)
        const diffDays = Math.ceil((now.getTime() - interviewDate.getTime()) / (1000 * 60 * 60 * 24))
        if (diffDays <= 2) {
          items.push({
            type: 'thank_you',
            title: `Send thank you to ${iv.interviewer}`,
            due: formatDateForInput(new Date(interviewDate.getTime() + 24 * 60 * 60 * 1000)),
            application_id: app.application_id,
            company: app.job.company,
          })
        }
      }
    })
  })

  return items.sort((a, b) => new Date(a.due).getTime() - new Date(b.due).getTime()).slice(0, 10)
}

function formatDateForInput(date: Date): string {
  return date.toISOString().split('T')[0]
}

export function getResumeAnalysis(): string | null {
  return readMarkdown('resume-analysis.md')
}

export function getSearchHistory(): any {
  return readJson('search-history.json')
}

// Client-safe utilities (no fs)
export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))

  if (diffDays > 7) return formatDate(dateString)
  if (diffDays > 0) return `${diffDays}d ago`
  if (diffHours > 0) return `${diffHours}h ago`
  return 'Just now'
}

export function getTierColor(tier: number): string {
  switch (tier) {
    case 1:
      return 'bg-tier1 text-tier1-foreground'
    case 2:
      return 'bg-tier2 text-tier2-foreground'
    case 3:
      return 'bg-tier3 text-tier3-foreground'
    default:
      return 'bg-muted text-muted-foreground'
  }
}

export function getTierLabel(tier: number): string {
  switch (tier) {
    case 1:
      return 'Tier 1: Strong Match'
    case 2:
      return 'Tier 2: Good Match'
    case 3:
      return 'Tier 3: Stretch'
    default:
      return 'Tier 4: Poor Match'
  }
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    applied: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
    screening: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    technical: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    onsite: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
    offer: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    withdrawn: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    ghosted: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400',
  }
  return colors[status] || 'bg-muted text-muted-foreground'
}

// Resume functions
const RESUME_DIR = path.join(JOB_SEARCH_DIR, 'resumes')

function ensureResumeDir() {
  if (!fs.existsSync(RESUME_DIR)) {
    fs.mkdirSync(RESUME_DIR, { recursive: true })
  }
}

export function getResumes(): Resume[] {
  ensureResumeDir()
  const files = fs.readdirSync(RESUME_DIR).filter(f => f.endsWith('.json'))
  return files
    .map(f => readJson<Resume>(`resumes/${f}`))
    .filter(Boolean)
    .sort((a, b) => new Date(b!.uploaded_at).getTime() - new Date(a!.uploaded_at).getTime()) as Resume[]
}

export function getResume(id: string): Resume | null {
  return readJson<Resume>(`resumes/${id}.json`)
}

export function getActiveResume(): Resume | null {
  const resumes = getResumes()
  return resumes.find(r => r.is_active) || resumes[0] || null
}

export function saveResume(resume: Resume): void {
  ensureResumeDir()
  const filePath = path.join(RESUME_DIR, `${resume.id}.json`)
  fs.writeFileSync(filePath, JSON.stringify(resume, null, 2))
}

export function deleteResume(id: string): void {
  const filePath = path.join(RESUME_DIR, `${id}.json`)
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath)
  }
}

export function setActiveResume(id: string): void {
  const resumes = getResumes()
  resumes.forEach(r => {
    r.is_active = r.id === id
    saveResume(r)
  })
}

// Mock resume parsing (in real app, this would use a PDF parser or AI)
export function parseResumeFile(file: Buffer, fileName: string): ParsedResumeContent {
  // This is a mock - in production, use pdf-parse, mammoth, or AI parsing
  const profile = getProfile()
  return {
    basics: {
      name: profile?.basics.name || 'Agrim Sharma',
      email: profile?.basics.email || 'agrim.sharma@outlook.com',
      phone: profile?.basics.phone || '+91-88006-73006',
      location: profile?.basics.location || 'Gurgaon, India',
      linkedin: profile?.basics.linkedin || 'linkedin.com/in/agrimsharma',
      github: profile?.basics.github || 'github.com/agrimsharma',
      portfolio: profile?.basics.portfolio || '',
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
}

// Mock ATS scoring
export function calculateATSScore(content: ParsedResumeContent): ATSScore {
  const issues: ATSScore['issues'] = []
  const foundKeywords = [
    'Python', 'AWS', 'Kubernetes', 'Microservices', 'System Design', 'Leadership',
    'GenAI', 'RAG', 'LangChain', 'Terraform', 'Docker', 'CI/CD', 'PostgreSQL', 'Kafka'
  ]
  const missingKeywords = [
    'React', 'TypeScript', 'GraphQL', 'gRPC', 'Helm', 'Istio', 'Prometheus', 'Grafana'
  ]

  // Check for issues
  if (!content.basics.linkedin) {
    issues.push({ type: 'warning', section: 'Contact', message: 'LinkedIn profile missing', suggestion: 'Add LinkedIn URL to increase visibility' })
  }
  if (!content.basics.github) {
    issues.push({ type: 'warning', section: 'Contact', message: 'GitHub profile missing', suggestion: 'Add GitHub to showcase code portfolio' })
  }
  if (content.experience.length < 2) {
    issues.push({ type: 'info', section: 'Experience', message: 'Limited work history', suggestion: 'Add more roles or expand current role details' })
  }
  if (content.skills.flatMap(s => s.skills).length < 15) {
    issues.push({ type: 'warning', section: 'Skills', message: 'Few skills listed', suggestion: 'Add more relevant technical skills' })
  }

  // Calculate score based on completeness
  let score = 50 // Base score

  // Contact info
  if (content.basics.name) score += 2
  if (content.basics.email) score += 2
  if (content.basics.phone) score += 2
  if (content.basics.location) score += 2
  if (content.basics.linkedin) score += 3
  if (content.basics.github) score += 3
  if (content.basics.portfolio) score += 2
  if (content.basics.summary && content.basics.summary.length > 50) score += 5

  // Experience
  score += Math.min(content.experience.length * 5, 15)
  const totalHighlights = content.experience.reduce((sum, exp) => sum + exp.highlights.length, 0)
  score += Math.min(totalHighlights * 2, 10)

  // Education
  score += Math.min(content.education.length * 3, 6)

  // Skills
  const totalSkills = content.skills.flatMap(s => s.skills).length
  score += Math.min(totalSkills * 1.5, 15)

  // Projects
  score += Math.min(content.projects.length * 3, 6)

  // Certifications
  score += Math.min(content.certifications.length * 2, 4)

  // Cap at 100
  score = Math.min(Math.round(score), 100)

  // Calculate section scores
  const contactScore = ((content.basics.name ? 1 : 0) + (content.basics.email ? 1 : 0) + (content.basics.phone ? 1 : 0) + (content.basics.location ? 1 : 0) + (content.basics.linkedin ? 1 : 0) + (content.basics.github ? 1 : 0) + (content.basics.portfolio ? 1 : 0) + (content.basics.summary && content.basics.summary.length > 50 ? 1 : 0)) / 8 * 100
  const experienceScore = Math.min((content.experience.length / 3) * 100, 100)
  const structureScore = content.experience.length >= 2 && totalHighlights >= 3 ? 85 : 50
  const readabilityScore = content.basics.summary && content.basics.summary.length > 50 ? 88 : 60
  const keywordsScore = totalSkills >= 15 ? 75 : 40

  return {
    overall: score,
    sections: {
      format: Math.round(90),
      keywords: Math.round(keywordsScore),
      structure: Math.round(structureScore),
      readability: Math.round(readabilityScore),
      contact: Math.round(contactScore),
    },
    keyword_analysis: {
      found: foundKeywords,
      missing: missingKeywords,
      density: 12.5,
    },
    issues,
  }
}

// Mock AI suggestions
export function generateAISuggestions(content: ParsedResumeContent, targetRole?: string): AISuggestion[] {
  return [
    {
      id: 'ai_1',
      type: 'improve',
      section: 'Summary',
      original: content.basics.summary,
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
}