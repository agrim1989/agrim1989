'use client'

import { useState, useEffect } from 'react'
import {
  Search,
  Filter,
  Briefcase,
  Building2,
  MapPin,
  DollarSign,
  Clock,
  CheckCircle,
  Loader2,
  Sparkles,
  Target,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Progress } from '@/components/ui/progress'
import { cn, formatDate } from '@/lib/utils'
import { Resume } from '@/types'

interface JobSearchPanelProps {
  resume: Resume | null
  matchedJobs: any[]
  onJobsFound: (jobs: any[]) => void
  onNext?: () => void
}

interface Job {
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

const MOCK_JOBS: Job[] = [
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

export function JobSearchPanel({ resume, matchedJobs, onJobsFound, onNext }: JobSearchPanelProps) {
  const [searching, setSearching] = useState(false)
  const [searchProgress, setSearchProgress] = useState(0)
  const [jobs, setJobs] = useState<Job[]>(matchedJobs.length > 0 ? matchedJobs : [])
  const [filters, setFilters] = useState({
    query: '',
    location: '',
    minSalary: 0,
    jobType: '',
    source: '',
    minMatch: 0,
  })
  const [sortBy, setSortBy] = useState<'match' | 'date' | 'salary'>('match')
  const [selectedJobs, setSelectedJobs] = useState<string[]>([])
  const [activeTab, setActiveTab] = useState<'all' | 'high' | 'saved'>('all')

  const handleSearch = () => {
    if (!resume) return
    setSearching(true)
    setSearchProgress(0)

    const interval = setInterval(() => {
      setSearchProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + Math.random() * 15
      })
    }, 300)

    setTimeout(() => {
      clearInterval(interval)
      setSearchProgress(100)
      // Simulate matching based on resume skills
      const matched = MOCK_JOBS.map(job => ({
        ...job,
        match_score: calculateMatchScore(resume.parsed_content, job),
      })).sort((a, b) => b.match_score - a.match_score)
      setJobs(matched)
      onJobsFound(matched)
      setSearching(false)
      setSearchProgress(0)
    }, 2000)
  }

  useEffect(() => {
    if (matchedJobs.length > 0 && jobs.length === 0) {
      setJobs(matchedJobs)
    }
  }, [matchedJobs, jobs.length])

  const filteredJobs = jobs
    .filter(job => {
      if (filters.query && !job.title.toLowerCase().includes(filters.query.toLowerCase()) &&
          !job.company.toLowerCase().includes(filters.query.toLowerCase())) return false
      if (filters.location && !job.location.toLowerCase().includes(filters.location.toLowerCase())) return false
      if (filters.minSalary && (job.salary_max || 0) < filters.minSalary) return false
      if (filters.jobType && job.type !== filters.jobType) return false
      if (filters.source && job.source !== filters.source) return false
      if (filters.minMatch && job.match_score < filters.minMatch) return false
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'match') return b.match_score - a.match_score
      if (sortBy === 'date') return new Date(b.posted_date).getTime() - new Date(a.posted_date).getTime()
      if (sortBy === 'salary') return (b.salary_max || 0) - (a.salary_max || 0)
      return 0
    })

  const highMatchJobs = filteredJobs.filter(j => j.match_score >= 80)
  const savedJobs = filteredJobs.filter(j => selectedJobs.includes(j.id))

  const toggleJobSelection = (jobId: string) => {
    setSelectedJobs(prev => prev.includes(jobId)
      ? prev.filter(id => id !== jobId)
      : [...prev, jobId]
    )
  }

  const handleApplySelected = () => {
    // This will be handled by the parent workflow
  }

  if (!resume) {
    return (
      <Card className="w-full">
        <CardContent className="py-12 text-center">
          <Briefcase className="w-16 h-16 mx-auto text-muted-foreground/50" />
          <h3 className="text-xl font-semibold mt-4">No Resume Loaded</h3>
          <p className="text-muted-foreground">Complete previous steps to search for jobs</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Search Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Job Search</h3>
                <p className="text-sm text-muted-foreground">
                  Find matching jobs across 8+ portals using your optimized resume
                </p>
              </div>
            </div>
            <Button
              onClick={handleSearch}
              disabled={searching}
              className="gap-2"
              size="lg"
            >
              {searching ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Searching... {searchProgress}%
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Search Jobs
                </>
              )}
            </Button>
          </div>

          {searching && (
            <Progress value={searchProgress} className="mt-4 h-2" />
          )}
        </CardContent>
      </Card>

      {/* Filters */}
      {jobs.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <Input
                  placeholder="Search title, company..."
                  value={filters.query}
                  onChange={e => setFilters(prev => ({ ...prev, query: e.target.value }))}
                  className="max-w-xs"
                />
              </div>
              <div className="flex-1 min-w-[150px]">
                <Input
                  placeholder="Location"
                  value={filters.location}
                  onChange={e => setFilters(prev => ({ ...prev, location: e.target.value }))}
                  className="max-w-xs"
                />
              </div>
              <Select value={filters.minMatch.toString()} onValueChange={v => setFilters(prev => ({ ...prev, minMatch: parseInt(v) }))}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Min Match %" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">All Matches</SelectItem>
                  <SelectItem value="50">50%+</SelectItem>
                  <SelectItem value="70">70%+</SelectItem>
                  <SelectItem value="80">80%+ (High)</SelectItem>
                  <SelectItem value="90">90%+ (Excellent)</SelectItem>
                </SelectContent>
              </Select>
              <Select onValueChange={(v: string) => setSortBy(v as 'match' | 'date' | 'salary')}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="match">Best Match</SelectItem>
                  <SelectItem value="date">Newest First</SelectItem>
                  <SelectItem value="salary">Highest Salary</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results Tabs */}
      {jobs.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex flex-col space-y-4">
              <div className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground grid w-full grid-cols-3">
                <Button
                  variant={activeTab === 'all' ? 'default' : 'ghost'}
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                  onClick={() => setActiveTab('all')}
                >
                  All Jobs ({filteredJobs.length})
                </Button>
                <Button
                  variant={activeTab === 'high' ? 'default' : 'ghost'}
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                  onClick={() => setActiveTab('high')}
                >
                  High Match ({highMatchJobs.length})
                </Button>
                <Button
                  variant={activeTab === 'saved' ? 'default' : 'ghost'}
                  className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                  onClick={() => setActiveTab('saved')}
                >
                  Selected ({selectedJobs.length})
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {(activeTab === 'all' ? filteredJobs : activeTab === 'high' ? highMatchJobs : savedJobs).map((job, index) => (
                <JobCard
                  key={job.id}
                  job={job}
                  index={index}
                  selected={selectedJobs.includes(job.id)}
                  onSelect={toggleJobSelection}
                />
              ))}
            </div>

            {(activeTab === 'all' ? filteredJobs : activeTab === 'high' ? highMatchJobs : savedJobs).length === 0 && (
              <div className="text-center py-12">
                <Filter className="w-12 h-12 mx-auto text-muted-foreground/50" />
                <p className="text-muted-foreground mt-3">No jobs match your filters</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      {jobs.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="grid gap-4 md:grid-cols-4">
              <StatItem label="Total Found" value={jobs.length} icon={<Briefcase className="w-5 h-5" />} />
              <StatItem label="High Match (80%+)" value={jobs.filter(j => j.match_score >= 80).length} icon={<Target className="w-5 h-5" />} color="green" />
              <StatItem label="Selected" value={selectedJobs.length} icon={<CheckCircle className="w-5 h-5" />} color="blue" />
              <StatItem label="Avg Match" value={`${Math.round(jobs.reduce((a, b) => a + b.match_score, 0) / jobs.length)}%`} icon={<Sparkles className="w-5 h-5" />} color="purple" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Next Step */}
      {jobs.length > 0 && selectedJobs.length > 0 && (
        <div className="flex justify-end">
          <Button size="lg" className="gap-2" onClick={onNext}>
            Continue to Auto Apply ({selectedJobs.length} jobs)
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  )
}

function JobCard({ job, index, selected, onSelect }: { job: Job; index: number; selected: boolean; onSelect: (id: string) => void }) {
  const getMatchColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30'
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30'
    return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30'
  }

  const formatSalary = (min?: number, max?: number) => {
    if (min === undefined && max === undefined) return 'Not specified'
    const format = (n: number) => `$${(n / 1000).toFixed(0)}K`
    if (min !== undefined && max !== undefined) return `${format(min)} - ${format(max)}`
    if (max !== undefined) return `Up to ${format(max)}`
    return `From ${format(min!)}`
  }

  return (
    <Card
      className={cn(
        'transition-all hover:shadow-md',
        selected && 'border-primary ring-1 ring-primary/20 bg-primary/5'
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onSelect(job.id)}
            className="mt-1 w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold truncate">{job.title}</h4>
                  <Badge variant="outline" className="whitespace-nowrap">{job.source}</Badge>
                </div>
                <p className="text-primary font-medium">{job.company}</p>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                  <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{formatSalary(job.salary_min, job.salary_max)}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{job.type}</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" />Posted {formatDate(job.posted_date)}</span>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className={cn('w-16 h-16 rounded-xl flex items-center justify-center font-bold text-lg', getMatchColor(job.match_score))}>
                  {job.match_score}%
                </div>
                <Badge variant="outline" className="gap-1">
                  <Target className="w-3 h-3" />
                  Match
                </Badge>
              </div>
            </div>

            <div className="mt-3 pt-3 border-t">
              <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {job.skills_match.matched.slice(0, 5).map(skill => (
                  <Badge key={skill} variant="default" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                    {skill}
                  </Badge>
                ))}
                {job.skills_match.missing.slice(0, 3).map(skill => (
                  <Badge key={skill} variant="outline" className="border-dashed text-orange-600 border-orange-300">
                    + {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function StatItem({ label, value, icon, color = 'primary' }: { label: string; value: number | string; icon: React.ReactNode; color?: string }) {
  const colorClasses = {
    primary: 'text-primary bg-primary/10',
    green: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400',
    blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400',
    purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400',
  }

  return (
    <div className="text-center p-3">
      <div className={cn('w-10 h-10 rounded-lg mx-auto mb-2 flex items-center justify-center', colorClasses[color as keyof typeof colorClasses])}>
        {icon}
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function calculateMatchScore(resumeContent: any, job: Job): number {
  const resumeSkills = resumeContent.skills?.flatMap((s: any) => s.skills) || []
  const resumeTech = resumeContent.experience?.flatMap((e: any) => e.technologies) || []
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