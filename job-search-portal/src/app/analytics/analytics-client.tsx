'use client'

import { PipelineSummary, MatchedJobs, Profile } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  TrendingUp,
  Target,
  Clock,
  BarChart2,
  PieChart,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts'

// Mock analytics data (in real app, this would come from props)
const pipelineData = [
  { stage: 'Applied', count: 23, conversion: null },
  { stage: 'Screening', count: 8, conversion: 35 },
  { stage: 'Technical', count: 4, conversion: 50 },
  { stage: 'Onsite', count: 2, conversion: 50 },
  { stage: 'Offer', count: 1, conversion: 50 },
]

const sourceData = [
  { source: 'LinkedIn', applications: 15, screens: 5, interviews: 3, offers: 1, rate: 6.7 },
  { source: 'Indeed', applications: 8, screens: 2, interviews: 1, offers: 0, rate: 0 },
  { source: 'Referral', applications: 5, screens: 4, interviews: 3, offers: 1, rate: 20 },
  { source: 'Company Portal', applications: 4, screens: 1, interviews: 0, offers: 0, rate: 0 },
  { source: 'Wellfound', applications: 3, screens: 1, interviews: 0, offers: 0, rate: 0 },
  { source: 'Glassdoor', applications: 2, screens: 0, interviews: 0, offers: 0, rate: 0 },
]

const timelineData = [
  { week: 'Week 1', applied: 8, responses: 2, interviews: 0 },
  { week: 'Week 2', applied: 12, responses: 4, interviews: 1 },
  { week: 'Week 3', applied: 6, responses: 3, interviews: 2 },
  { week: 'Week 4', applied: 10, responses: 5, interviews: 1 },
  { week: 'Week 5', applied: 5, responses: 2, interviews: 2 },
  { week: 'Week 6', applied: 8, responses: 3, interviews: 1 },
]

const resumeData = [
  { version: 'v1.0 (Original)', applications: 12, screens: 2, rate: 16.7 },
  { version: 'v1.1 (Keywords)', applications: 15, screens: 4, rate: 26.7 },
  { version: 'v1.2 (Quantified)', applications: 10, screens: 5, rate: 50 },
  { version: 'v2.0 (Restructured)', applications: 8, screens: 4, rate: 50 },
]

const skillGaps = [
  { skill: 'Go', count: 23, tier: 1 },
  { skill: 'Kubernetes', count: 19, tier: 1 },
  { skill: 'React Native', count: 12, tier: 2 },
  { skill: 'System Design', count: 31, tier: 1 },
  { skill: 'Platform Engineering', count: 15, tier: 2 },
  { skill: 'SRE/Incident Mgmt', count: 18, tier: 1 },
]

const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899']

interface AnalyticsClientProps {
  initialPipeline: PipelineSummary
  initialMatchedJobs: MatchedJobs | null
  initialProfile: Profile | null
}

export default function AnalyticsClient({ initialPipeline, initialMatchedJobs, initialProfile }: AnalyticsClientProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Analytics & Insights</h1>
        <p className="text-muted-foreground">Track your job search performance and optimize strategy</p>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-900/30">
              <TrendingUp className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">12.5%</p>
              <p className="text-sm text-muted-foreground">Overall Response Rate</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg bg-green-100 p-3 dark:bg-green-900/30">
              <Target className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">35%</p>
              <p className="text-sm text-muted-foreground">Applied → Screen</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg bg-purple-100 p-3 dark:bg-purple-900/30">
              <Clock className="h-6 w-6 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">18 days</p>
              <p className="text-sm text-muted-foreground">Avg Time to Offer</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="rounded-lg bg-orange-100 p-3 dark:bg-orange-900/30">
              <BarChart2 className="h-6 w-6 text-orange-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">$480k</p>
              <p className="text-sm text-muted-foreground">Best Offer (Yr1)</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pipeline Funnel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart2 className="h-5 w-5" /> Pipeline Funnel</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="stage" type="category" width={100} />
                  <Tooltip formatter={(value: number) => [value, 'Applications']} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {pipelineData.map((stage, i) => (
                <div key={stage.stage} className="flex items-center justify-between text-sm">
                  <span>{stage.stage}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{stage.count}</span>
                    {stage.conversion !== null && (
                      <Badge variant="outline" className="text-xs">
                        {stage.conversion}% conversion
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Source Effectiveness */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieChart className="h-5 w-5" /> Source Effectiveness</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex">
              <ResponsiveContainer width="50%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={sourceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="applications"
                    label={({ source, applications }) => `${source}: ${applications}`}
                  >
                    {sourceData.map((_, i) => <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(value: number) => [value, 'Applications']} />
                </RechartsPieChart>
              </ResponsiveContainer>
              <div className="flex-1 p-4 overflow-y-auto">
                <div className="space-y-2">
                  {sourceData.map((s, i) => (
                    <div key={s.source} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <span>{s.source}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-medium">{s.applications} apps</span>
                        <span className="text-muted-foreground ml-2">→ {s.rate}% offer rate</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5" /> Weekly Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="applied" stroke="#3b82f6" strokeWidth={2} dot={false} name="Applied" />
                  <Line type="monotone" dataKey="responses" stroke="#22c55e" strokeWidth={2} dot={false} name="Responses" />
                  <Line type="monotone" dataKey="interviews" stroke="#f59e0b" strokeWidth={2} dot={false} name="Interviews" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Resume A/B Test */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" /> Resume Version Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resumeData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="version" type="category" width={140} />
                  <Tooltip formatter={(value: number) => [value, '%']} />
                  <Bar dataKey="rate" fill="#8b5cf6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {resumeData.map((r, i) => (
                <div key={r.version} className="flex items-center justify-between text-sm">
                  <span>{r.version}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={i === resumeData.length - 1 ? 'tier1' : 'outline'}>
                      {r.rate}% screen rate
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Skill Gaps */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Target className="h-5 w-5" /> Top Skill Gaps Across Target Jobs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {skillGaps.map((gap, i) => (
              <Badge
                key={gap.skill}
                variant={gap.tier === 1 ? 'tier1' : 'tier2'}
                className="gap-1 text-sm px-3 py-1.5"
              >
                {gap.skill}
                <span className={cn(
                  'px-2 py-0.5 rounded text-xs font-medium',
                  gap.tier === 1 ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                  'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                )}>
                  {gap.count} jobs
                </span>
              </Badge>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Learning <strong>Go</strong> and <strong>Kubernetes</strong> would unlock 23+ and 19+ additional Tier 1/2 matches respectively.
          </p>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> AI Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { icon: ArrowUpRight, color: 'text-green-500', title: 'Expand Keywords', desc: 'Add "Platform Engineering", "DevEx", "Technical Leadership" to search — 34% more Tier 1 matches' },
              { icon: ArrowUpRight, color: 'text-blue-500', title: 'Resume Version', desc: 'v2.0 has 50% screen rate vs 16% for v1.0 — make v2.0 primary' },
              { icon: ArrowUpRight, color: 'text-purple-500', title: 'Referral Focus', desc: 'Referral channel has 20% offer rate vs 6.7% LinkedIn — prioritize networking for Stripe, Plaid' },
              { icon: ArrowDownRight, color: 'text-yellow-500', title: 'Reduce Applications', desc: 'Indeed and Glassdoor show 0% offer rate after 10 apps — pause these sources' },
              { icon: ArrowUpRight, color: 'text-orange-500', title: 'Timing', desc: 'Applications submitted Tuesday-Thursday get 2.3x more responses — schedule submissions' },
            ].map((rec, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                <rec.icon className={cn('h-5 w-5 shrink-0 mt-0.5', rec.color)} />
                <div>
                  <p className="font-medium">{rec.title}</p>
                  <p className="text-sm text-muted-foreground">{rec.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}