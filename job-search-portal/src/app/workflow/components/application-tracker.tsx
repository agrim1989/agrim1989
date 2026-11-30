'use client'

import { useState } from 'react'
import {
  Send,
  CheckCircle,
  Clock,
  AlertCircle,
  XCircle,
  Loader2,
  ArrowRight,
  ChevronRight,
  FileText,
  Briefcase,
  Building2,
  MapPin,
  DollarSign,
  Calendar,
  Eye,
  Edit,
  Trash2,
  Kanban,
  Plus,
  Filter,
  Download,
  Sparkles,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { cn, formatDate } from '@/lib/utils'
import { Resume } from '@/types'

interface ApplicationTrackerProps {
  resume: Resume | null
  matchedJobs: any[]
  selectedJobs: string[]
  applications: any[]
  onJobSelection: (jobIds: string[]) => void
  onSubmit: (apps: any[]) => void
  viewOnly?: boolean
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  applied: { label: 'Applied', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400', icon: Clock },
  screening: { label: 'Screening', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400', icon: FileText },
  interview: { label: 'Interview', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400', icon: Briefcase },
  offer: { label: 'Offer', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle },
  rejected: { label: 'Rejected', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400', icon: XCircle },
  withdrawn: { label: 'Withdrawn', color: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400', icon: AlertCircle },
} as const

const STATUS_ORDER = ['applied', 'screening', 'interview', 'offer', 'rejected', 'withdrawn']

const MOCK_JOBS: any[] = [
  { id: 'job_1', title: 'Staff Software Engineer - Platform', company: 'Stripe', location: 'San Francisco, CA', match_score: 92, salary_max: 300000 },
  { id: 'job_2', title: 'Principal Engineer - AI/ML Platform', company: 'Databricks', location: 'Seattle, WA', match_score: 88, salary_max: 350000 },
  { id: 'job_3', title: 'Engineering Manager - Platform', company: 'Vercel', location: 'Remote', match_score: 85, salary_max: 250000 },
  { id: 'job_4', title: 'Senior Staff Engineer - Infrastructure', company: 'Airbnb', location: 'San Francisco, CA', match_score: 78, salary_max: 400000 },
  { id: 'job_5', title: 'Platform Engineer - AI Infrastructure', company: 'Anthropic', location: 'San Francisco, CA', match_score: 82, salary_max: 320000 },
]

export function ApplicationTracker({
  resume,
  matchedJobs,
  selectedJobs,
  applications,
  onJobSelection,
  onSubmit,
  viewOnly = false,
}: ApplicationTrackerProps) {
  const [activeView, setActiveView] = useState<'kanban' | 'list'>('kanban')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [submitting, setSubmitting] = useState(false)
  const [submitProgress, setSubmitProgress] = useState(0)
  const [localApplications, setLocalApplications] = useState<any[]>(applications)

  // Sync with parent applications
  if (applications.length !== localApplications.length) {
    setLocalApplications(applications)
  }

  const jobsToApply = matchedJobs.filter(j => selectedJobs.includes(j.id))
  const pendingJobs = jobsToApply.filter(j => !localApplications.some(a => a.job_id === j.id))

  const getStatusConfig = (status: string) => STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.applied

  const handleAutoApply = async () => {
    if (pendingJobs.length === 0) return

    setSubmitting(true)
    setSubmitProgress(0)

    const interval = setInterval(() => {
      setSubmitProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + Math.random() * 15
      })
    }, 300)

    // Simulate application submission
    setTimeout(() => {
      clearInterval(interval)
      setSubmitProgress(100)

      const newApplications = pendingJobs.map((job, index) => ({
        id: `app_${Date.now()}_${index}`,
        job_id: job.id,
        job_title: job.title,
        company: job.company,
        status: 'applied' as const,
        applied_date: new Date().toISOString(),
        match_score: job.match_score,
        salary_max: job.salary_max,
        resume_version: resume?.version,
        cover_letter: generateCoverLetter(resume!, job),
        notes: '',
        follow_up_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      }))

      setLocalApplications(prev => [...newApplications, ...prev])
      onSubmit(newApplications)
      setSubmitting(false)
      setSubmitProgress(0)
    }, 2000)
  }

  const updateApplicationStatus = (appId: string, newStatus: string) => {
    setLocalApplications(prev =>
      prev.map(app =>
        app.id === appId ? { ...app, status: newStatus, updated_at: new Date().toISOString() } : app
      )
    )
  }

  const deleteApplication = (appId: string) => {
    setLocalApplications(prev => prev.filter(app => app.id !== appId))
  }

  const groupedApps = STATUS_ORDER.reduce((acc, status) => {
    const apps = localApplications
      .filter(app => filterStatus === 'all' || app.status === filterStatus)
      .filter(app => app.status === status)
      .sort((a, b) => new Date(b.applied_date).getTime() - new Date(a.applied_date).getTime())
    if (apps.length > 0) acc[status] = apps
    return acc
  }, {} as Record<string, any[]>)

  if (!resume) {
    return (
      <Card className="w-full">
        <CardContent className="py-12 text-center">
          <FileText className="w-16 h-16 mx-auto text-muted-foreground/50" />
          <h3 className="text-xl font-semibold mt-4">No Resume Loaded</h3>
          <p className="text-muted-foreground">Complete previous steps to track applications</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Kanban className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Application Tracker</h3>
                <p className="text-sm text-muted-foreground">
                  {viewOnly ? 'Track your job applications through the pipeline' : 'Apply to selected jobs and track progress'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {!viewOnly && pendingJobs.length > 0 && (
                <Button
                  onClick={handleAutoApply}
                  disabled={submitting}
                  className="gap-2"
                  size="lg"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Applying... {submitProgress}%
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Auto Apply ({pendingJobs.length})
                    </>
                  )}
                </Button>
              )}

              <Select value={activeView} onValueChange={(v: string) => setActiveView(v as 'kanban' | 'list')}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="View" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="kanban">Kanban Board</SelectItem>
                  <SelectItem value="list">List View</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  {STATUS_ORDER.map(s => (
                    <SelectItem key={s} value={s}>{STATUS_CONFIG[s as keyof typeof STATUS_CONFIG].label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {submitting && (
            <Progress value={submitProgress} className="mt-4 h-2" />
          )}
        </CardContent>
      </Card>

      {/* Pending Applications (if not viewOnly) */}
      {!viewOnly && pendingJobs.length > 0 && (
        <Card className="border-yellow-200 dark:border-yellow-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              Ready to Apply ({pendingJobs.length})
            </CardTitle>
            <Button variant="outline" size="sm" onClick={handleAutoApply} disabled={submitting}>
              Apply Now
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {pendingJobs.map(job => (
                <PendingJobCard key={job.id} job={job} />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Kanban Board */}
      {activeView === 'kanban' && localApplications.length > 0 && (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {STATUS_ORDER.map(status => {
            const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG]
            const apps = groupedApps[status] || []
            return (
              <KanbanColumn
                key={status}
                status={status}
                config={config}
                applications={apps}
                onStatusChange={updateApplicationStatus}
                onDelete={deleteApplication}
              />
            )
          })}
        </div>
      )}

      {/* List View */}
      {activeView === 'list' && localApplications.length > 0 && (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="p-4 text-left text-sm font-medium text-muted-foreground">Job</th>
                    <th className="p-4 text-left text-sm font-medium text-muted-foreground">Company</th>
                    <th className="p-4 text-left text-sm font-medium text-muted-foreground">Match</th>
                    <th className="p-4 text-left text-sm font-medium text-muted-foreground">Status</th>
                    <th className="p-4 text-left text-sm font-medium text-muted-foreground">Applied</th>
                    <th className="p-4 text-left text-sm font-medium text-muted-foreground">Follow-up</th>
                    <th className="p-4 text-right text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {localApplications
                    .filter(app => filterStatus === 'all' || app.status === filterStatus)
                    .sort((a, b) => new Date(b.applied_date).getTime() - new Date(a.applied_date).getTime())
                    .map(app => (
                      <ApplicationRow
                        key={app.id}
                        app={app}
                        onStatusChange={updateApplicationStatus}
                        onDelete={deleteApplication}
                      />
                    ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {localApplications.length === 0 && pendingJobs.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Kanban className="w-16 h-16 mx-auto text-muted-foreground/50" />
            <h3 className="text-xl font-semibold mt-4">No Applications Yet</h3>
            <p className="text-muted-foreground mt-2">
              {viewOnly ? 'Applications will appear here once you apply' : 'Select jobs and click "Auto Apply" to submit applications'}
            </p>
            {!viewOnly && selectedJobs.length === 0 && (
              <p className="text-muted-foreground mt-1">First, select jobs in the Job Search step</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      {localApplications.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="grid gap-4 md:grid-cols-5">
              <StatItem label="Total" value={localApplications.length} icon={<FileText className="w-5 h-5" />} />
              <StatItem label="Interviews" value={localApplications.filter(a => a.status === 'interview').length} icon={<Briefcase className="w-5 h-5" />} color="purple" />
              <StatItem label="Offers" value={localApplications.filter(a => a.status === 'offer').length} icon={<CheckCircle className="w-5 h-5" />} color="green" />
              <StatItem label="Pending" value={localApplications.filter(a => ['applied', 'screening'].includes(a.status)).length} icon={<Clock className="w-5 h-5" />} color="blue" />
              <StatItem label="Response Rate" value={`${Math.round((localApplications.filter(a => a.status !== 'applied').length / localApplications.length) * 100)}%`} icon={<Sparkles className="w-5 h-5" />} color="purple" />
            </div>
          </CardContent>
        </Card>
      )}

      {!viewOnly && localApplications.length > 0 && (
        <div className="flex justify-end">
          <Button size="lg" className="gap-2">
            Continue to Interview Prep
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  )
}

function PendingJobCard({ job }: { job: any }) {
  return (
    <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
      <h4 className="font-medium text-sm">{job.title}</h4>
      <p className="text-sm text-muted-foreground">{job.company}</p>
      <div className="flex items-center gap-2 mt-2">
        <Badge variant="outline" className="text-xs">Match: {job.match_score}%</Badge>
        <Badge variant="secondary" className="text-xs">${(job.salary_max / 1000).toFixed(0)}K</Badge>
      </div>
    </div>
  )
}

function KanbanColumn({
  status,
  config,
  applications,
  onStatusChange,
  onDelete,
}: {
  status: string
  config: typeof STATUS_CONFIG.applied
  applications: any[]
  onStatusChange: (id: string, status: string) => void
  onDelete: (id: string) => void
}) {
  const Icon = config.icon

  return (
    <div className="min-w-[280px] max-w-[280px] flex-shrink-0">
      <div className="bg-muted rounded-t-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <Icon className={cn('w-4 h-4', config.color.replace('bg-', 'text-').replace('dark:bg-', 'dark:text-'))} />
            <h4 className="font-medium capitalize">{config.label}</h4>
          </div>
          <Badge variant="secondary">{applications.length}</Badge>
        </div>
      </div>
      <div className="space-y-3 p-3 min-h-[400px]" id={`column-${status}`}>
        {applications.map(app => (
          <KanbanCard
            key={app.id}
            app={app}
            onStatusChange={onStatusChange}
            onDelete={onDelete}
          />
        ))}
        {applications.length === 0 && (
          <div className="text-center text-muted-foreground py-8 text-sm">
            Drag applications here
          </div>
        )}
      </div>
    </div>
  )
}

function KanbanCard({
  app,
  onStatusChange,
  onDelete,
}: {
  app: any
  onStatusChange: (id: string, status: string) => void
  onDelete: (id: string) => void
}) {
  const config = STATUS_CONFIG[app.status as keyof typeof STATUS_CONFIG]
  const Icon = config.icon

  return (
    <div
      className="bg-background border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow"
      draggable={true}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm truncate">{app.job_title}</h4>
          <p className="text-xs text-muted-foreground">{app.company}</p>
        </div>
        <Badge variant="outline" className={cn('text-xs ml-2', config.color)}>
          <Icon className="w-2.5 h-2.5 mr-1" />
        </Badge>
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <DollarSign className="w-3 h-3" />
          ${(app.salary_max / 1000).toFixed(0)}K
        </span>
        <Badge variant="outline" className="text-xs">Match: {app.match_score}%</Badge>
      </div>
      <div className="mt-2 flex gap-1">
        {STATUS_ORDER.map(s => (
          <button
            key={s}
            onClick={() => onStatusChange(app.id, s)}
            className={cn(
              'flex-1 py-1 px-2 text-xs rounded transition-colors',
              s === app.status
                ? config.color.replace('bg-', 'bg-').replace('text-', 'text-')
                : 'hover:bg-muted'
            )}
          >
            {STATUS_CONFIG[s as keyof typeof STATUS_CONFIG].label}
          </button>
        ))}
      </div>
    </div>
  )
}

function ApplicationRow({
  app,
  onStatusChange,
  onDelete,
}: {
  app: any
  onStatusChange: (id: string, status: string) => void
  onDelete: (id: string) => void
}) {
  const config = STATUS_CONFIG[app.status as keyof typeof STATUS_CONFIG]
  const Icon = config.icon

  return (
    <tr className="border-b hover:bg-muted/50">
      <td className="p-4">
        <div>
          <p className="font-medium">{app.job_title}</p>
          <p className="text-sm text-muted-foreground">{app.company}</p>
        </div>
      </td>
      <td className="p-4">
        <Badge variant="outline" className={cn(config.color)}>
          <Icon className="w-3 h-3 mr-1" />
          {config.label}
        </Badge>
      </td>
      <td className="p-4">
        <Select value={app.status} onValueChange={v => onStatusChange(app.id, v)}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            {STATUS_ORDER.map(s => (
              <SelectItem key={s} value={s}>{STATUS_CONFIG[s as keyof typeof STATUS_CONFIG].label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </td>
      <td className="p-4 text-sm text-muted-foreground">{formatDate(app.applied_date)}</td>
      <td className="p-4 text-sm text-muted-foreground">{app.follow_up_date ? formatDate(app.follow_up_date) : '—'}</td>
      <td className="p-4 text-right">
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon"><Edit className="w-4 h-4" /></Button>
          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => onDelete(app.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </td>
    </tr>
  )
}

function StatItem({ label, value, icon, color = 'primary' }: { label: string; value: number | string; icon: React.ReactNode; color?: string }) {
  const colorClasses = {
    primary: 'text-primary bg-primary/10',
    green: 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400',
    blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400',
    purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30 dark:text-purple-400',
    yellow: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400',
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

function generateCoverLetter(resume: Resume, job: any): string {
  return `Dear Hiring Manager at ${job.company},

I am writing to express my strong interest in the ${job.title} position. With ${resume.parsed_content.experience.length}+ years of experience in ${resume.parsed_content.skills[0]?.skills.slice(0, 3).join(', ')}, I have successfully ${resume.parsed_content.experience[0]?.highlights[0]?.toLowerCase()}.

My background in ${resume.parsed_content.basics.summary?.split('.')[0]} aligns perfectly with your requirements for ${job.requirements.slice(0, 3).join(', ')}. At ${resume.parsed_content.experience[0]?.company}, I ${resume.parsed_content.experience[0]?.highlights[1]?.toLowerCase()}.

I am particularly drawn to ${job.company}'s work in ${job.description.split('.')[0].toLowerCase()}. I would welcome the opportunity to discuss how my experience with ${resume.parsed_content.skills.flatMap(s => s.skills).slice(0, 5).join(', ')} can contribute to your team's success.

Thank you for your consideration.

Best regards,
${resume.parsed_content.basics.name}
${resume.parsed_content.basics.email}
${resume.parsed_content.basics.linkedin}`
}