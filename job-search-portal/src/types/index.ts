export interface Profile {
  basics: {
    name: string
    email: string
    phone: string
    location: string
    linkedin: string
    github: string
    portfolio: string
  }
  title: string
  years_experience: number
  skills: {
    languages: string[]
    frameworks: string[]
    cloud: string[]
    databases: string[]
    tools: string[]
    domains: string[]
    leadership?: string[]
    ai_ml?: string[]
  }
  preferences: {
    locations: string[]
    remote_ok: boolean
    hybrid_ok: boolean
    min_salary: number
    visa_sponsorship_needed: boolean
    company_stage: string[]
    industries: string[]
    role_types: string[]
    avoid: string[]
  }
  resume_highlights: string[]
}

export interface Job {
  id: string
  title: string
  company: string
  location: string
  type: string
  posted: string
  score: number
  tier: number
  source: string
  url: string
  salary_min?: number
  salary_max?: number
  salary_currency?: string
  description?: string
  requirements?: string[]
  skills?: string[]
  remote?: boolean
  company_size?: string
  industry?: string
  matched_skills?: string[]
  missing_skills?: string[]
  experience_gap?: string
}

export interface MatchedJobs {
  total: number
  tiers: {
    tier1: Job[]
    tier2: Job[]
    tier3: Job[]
    tier4: Job[]
  }
  summary: {
    tier1_count: number
    tier2_count: number
    tier3_count: number
    tier4_count: number
    top_skill_gaps: { skill: string; count: number }[]
    salary_alignment: number
    remote_friendly: number
  }
  search_metadata: {
    queries_executed: number
    time_taken: string
    sources_searched: { source: string; count: number }[]
    deduplication: { removed: number; merged: number }
  }
}

export interface Application {
  application_id: string
  job: Job
  status: 'applied' | 'screening' | 'technical' | 'onsite' | 'offer' | 'rejected' | 'withdrawn' | 'ghosted'
  status_history: StatusEntry[]
  documents: {
    resume: string
    cover_letter: string
    portfolio?: string
  }
  contacts: Contact[]
  interviews: Interview[]
  follow_ups: FollowUp[]
  notes: string
  rating: number
  priority: 'high' | 'medium' | 'low'
  created_at: string
  updated_at: string
}

export interface StatusEntry {
  status: string
  date: string
  notes: string
}

export interface Contact {
  name: string
  role: string
  email: string
  linkedin: string
}

export interface Interview {
  round: number
  type: string
  date: string
  duration: number
  interviewer: string
  status: 'scheduled' | 'completed' | 'cancelled'
  feedback?: string
}

export interface FollowUp {
  type: 'thank_you' | 'check_in' | 'reference' | 'negotiation'
  sent: boolean
  date?: string
  due?: string
  recipient?: string
  trigger?: string
}

export interface Analytics {
  pipeline: PipelineStage[]
  source_effectiveness: SourceMetric[]
  conversion_rates: ConversionMetric[]
  timeline: TimelineMetric[]
  resume_performance: ResumeMetric[]
}

export interface PipelineStage {
  stage: string
  count: number
  this_week: number
  avg_days: number
  conversion: number
}

export interface SourceMetric {
  source: string
  applications: number
  screens: number
  interviews: number
  offers: number
  conversion_rate: number
}

export interface ConversionMetric {
  from: string
  to: string
  rate: number
}

export interface TimelineMetric {
  week: string
  applied: number
  responses: number
  interviews: number
}

export interface ResumeMetric {
  version: string
  applications: number
  screens: number
  conversion_rate: number
}

export interface InterviewPrep {
  company: string
  role: string
  interview_type: string
  date: string
  company_intelligence: CompanyIntelligence
  focus_areas: FocusArea[]
  coding_prep: CodingPrep
  system_design: SystemDesignPrep
  behavioral: BehavioralPrep
  questions_to_ask: Question[]
  cheat_sheet: CheatSheetItem[]
}

export interface CompanyIntelligence {
  mission: string
  values: string[]
  tech_stack: string[]
  recent_news: string[]
  interview_process: string[]
}

export interface FocusArea {
  category: string
  items: string[]
  probability: 'high' | 'medium' | 'low'
}

export interface CodingPrep {
  patterns: { pattern: string; problems: string[]; context: string }[]
  company_themes: string[]
}

export interface SystemDesignPrep {
  likely_problems: { title: string; requirements: string[]; deep_dive: string[] }[]
  framework: string[]
}

export interface BehavioralPrep {
  value_mapping: { value: string; story: string; metrics: string }[]
  core_stories: string[]
}

export interface Question {
  audience: string
  question: string
}

export interface CheatSheetItem {
  key: string
  value: string
}

export interface PipelineSummary {
  applied: number
  screening: number
  technical: number
  onsite: number
  offer: number
  total: number
  action_items: ActionItem[]
}

export interface ActionItem {
  type: 'followup' | 'thank_you' | 'prepare' | 'submit' | 'deadline'
  title: string
  due: string
  application_id: string
  company: string
}

// Resume types
export interface Resume {
  id: string
  name: string
  version: string
  file_name: string
  file_size: number
  file_type: 'pdf' | 'docx' | 'txt'
  uploaded_at: string
  parsed_content: ParsedResumeContent
  ats_score?: ATSScore
  ai_suggestions?: AISuggestion[]
  is_active: boolean
}

export interface ParsedResumeContent {
  basics: {
    name: string
    email: string
    phone: string
    location: string
    linkedin: string
    github: string
    portfolio: string
    summary: string
  }
  experience: ExperienceEntry[]
  education: EducationEntry[]
  skills: SkillCategory[]
  projects: ProjectEntry[]
  certifications: CertificationEntry[]
  publications?: PublicationEntry[]
  awards?: AwardEntry[]
}

export interface ExperienceEntry {
  id: string
  title: string
  company: string
  location: string
  start_date: string
  end_date: string
  current: boolean
  highlights: string[]
  technologies: string[]
}

export interface EducationEntry {
  id: string
  degree: string
  school: string
  location: string
  graduation_date: string
  gpa?: string
  relevant_coursework?: string[]
}

export interface SkillCategory {
  category: string
  skills: string[]
}

export interface ProjectEntry {
  id: string
  name: string
  description: string
  technologies: string[]
  url?: string
  highlights: string[]
}

export interface CertificationEntry {
  id: string
  name: string
  issuer: string
  year: number
  url?: string
}

export interface PublicationEntry {
  id: string
  title: string
  venue: string
  date: string
  url?: string
}

export interface AwardEntry {
  id: string
  title: string
  issuer: string
  date: string
}

export interface ATSScore {
  overall: number
  sections: {
    format: number
    keywords: number
    structure: number
    readability: number
    contact: number
  }
  keyword_analysis: {
    found: string[]
    missing: string[]
    density: number
  }
  issues: ResumeIssue[]
}

export interface ResumeIssue {
  type: 'error' | 'warning' | 'info'
  section: string
  message: string
  suggestion: string
}

export interface AISuggestion {
  id: string
  type: 'improve' | 'add' | 'remove' | 'reformat' | 'keyword'
  section: string
  original: string
  suggested: string
  reason: string
  priority: 'high' | 'medium' | 'low'
  applied: boolean
}

export interface ResumeVersion {
  id: string
  resume_id: string
  version: string
  content: ParsedResumeContent
  created_at: string
  change_summary: string
  ats_score?: ATSScore
}