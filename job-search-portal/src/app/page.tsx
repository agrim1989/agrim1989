import { getPipelineSummary, getMatchedJobs, getProfile } from '@/lib/data'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import {
  Briefcase,
  TrendingUp,
  Target,
  Clock,
  AlertCircle,
  CheckCircle,
  Briefcase as BriefcaseIcon,
  Users,
  FileText,
} from 'lucide-react'
import { cn, formatRelativeTime, getTierColor, getTierLabel } from '@/lib/utils'

export default function Dashboard() {
  const pipeline = getPipelineSummary()
  const matchedJobs = getMatchedJobs()
  const profile = getProfile()

  const stats = [
    { label: 'Applications', value: pipeline.total, icon: BriefcaseIcon, color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/30' },
    { label: 'Tier 1 Matches', value: matchedJobs?.summary.tier1_count || 0, icon: Target, color: 'text-green-500', bg: 'bg-green-100 dark:bg-green-900/30' },
    { label: 'Interviews', value: pipeline.screening + pipeline.technical + pipeline.onsite, icon: Users, color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/30' },
    { label: 'Offers', value: pipeline.offer, icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-100 dark:bg-emerald-900/30' },
  ]

  const recentActionItems = pipeline.action_items.slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {profile?.basics.name?.split(' ')[0] || 'User'}. Here&apos;s your job search overview.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/jobs">
              <Briefcase className="mr-2 h-4 w-4" />
              Browse Jobs
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/applications">
              <FileText className="mr-2 h-4 w-4" />
              View Pipeline
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center gap-4 p-6">
              <div className={cn('rounded-lg p-3', stat.bg)}>
                <stat.icon className={cn('h-6 w-6', stat.color)} />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Pipeline Funnel */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Application Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between gap-4 overflow-x-auto">
              {[
                { stage: 'Applied', count: pipeline.applied, color: 'bg-blue-500' },
                { stage: 'Screening', count: pipeline.screening, color: 'bg-yellow-500' },
                { stage: 'Technical', count: pipeline.technical, color: 'bg-orange-500' },
                { stage: 'Onsite', count: pipeline.onsite, color: 'bg-purple-500' },
                { stage: 'Offer', count: pipeline.offer, color: 'bg-green-500' },
              ].map((stage) => (
                <div key={stage.stage} className="flex flex-col items-center min-w-[120px]">
                  <div className="relative w-full">
                    <div
                      className={cn('rounded-t-lg h-32 transition-all', stage.color)}
                      style={{ height: `${Math.max(40, (stage.count / Math.max(pipeline.total, 1)) * 100)}%` }}
                    />
                    <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center -translate-y-1/2">
                      <span className="text-xs font-bold text-white bg-black/50 px-1.5 py-0.5 rounded">
                        {stage.count}
                      </span>
                    </div>
                  </div>
                  <span className="mt-2 text-sm text-center text-muted-foreground">{stage.stage}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Job Matches</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {matchedJobs && (
              <>
                <div className="space-y-2">
                  {[
                    { tier: 1, label: 'Strong Match', count: matchedJobs.summary.tier1_count },
                    { tier: 2, label: 'Good Match', count: matchedJobs.summary.tier2_count },
                    { tier: 3, label: 'Stretch', count: matchedJobs.summary.tier3_count },
                    { tier: 4, label: 'Poor Match', count: matchedJobs.summary.tier4_count },
                  ].map((t) => (
                    <div key={t.tier} className="flex items-center justify-between">
                      <Badge variant={t.tier <= 3 ? `tier${t.tier}` as any : 'outline'}>
                        {t.label}
                      </Badge>
                      <span className="font-medium">{t.count}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground">
                    {matchedJobs.total} total jobs from {matchedJobs.search_metadata.sources_searched.length} sources
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Last updated: {formatRelativeTime(matchedJobs.search_metadata.time_taken)}
                  </p>
                </div>
              </>
            )}
            {!matchedJobs && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No job search data yet. Run the orchestrator to search.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Action Items */}
      {recentActionItems.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Action Items</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/applications">View all</Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActionItems.map((item) => (
                <div
                  key={`${item.application_id}-${item.type}`}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'rounded-full p-2',
                        item.type === 'followup' && 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
                        item.type === 'prepare' && 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
                        item.type === 'thank_you' && 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
                        item.type === 'submit' && 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
                      )}
                    >
                      {item.type === 'followup' && <AlertCircle className="h-4 w-4" />}
                      {item.type === 'prepare' && <Target className="h-4 w-4" />}
                      {item.type === 'thank_you' && <CheckCircle className="h-4 w-4" />}
                      {item.type === 'submit' && <Clock className="h-4 w-4" />}
                    </div>
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-muted-foreground">{item.company}</p>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    Due: {formatRelativeTime(item.due)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Skill Gaps */}
      {matchedJobs && matchedJobs.summary.top_skill_gaps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Top Skill Gaps</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {matchedJobs.summary.top_skill_gaps.slice(0, 10).map((gap) => (
                <Badge key={gap.skill} variant="outline">
                  {gap.skill} ({gap.count})
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}