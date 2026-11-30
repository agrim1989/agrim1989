'use client'

import { useState, useMemo } from 'react'
import { Application, PipelineSummary } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn, getStatusColor, formatRelativeTime } from '@/lib/utils'
import Link from 'next/link'
import {
  Plus,
  ExternalLink,
  Calendar,
  Mail,
  MessageSquare,
  CheckCircle,
  Clock,
  AlertCircle,
  ChevronDown,
  Trash2,
  Edit,
  Sparkles,
  Briefcase,
} from 'lucide-react'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'

const STATUS_ORDER = ['applied', 'screening', 'technical', 'onsite', 'offer', 'rejected', 'withdrawn', 'ghosted']
const STATUS_LABELS: Record<string, string> = {
  applied: 'Applied',
  screening: 'Screening',
  technical: 'Technical',
  onsite: 'Onsite',
  offer: 'Offer',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  ghosted: 'Ghosted',
}

interface ApplicationsClientProps {
  initialApplications: Application[]
  initialPipeline: PipelineSummary
}

export default function ApplicationsClient({ initialApplications, initialPipeline }: ApplicationsClientProps) {
  const [draggedApp, setDraggedApp] = useState<Application | null>(null)

  const appsByStatus = useMemo(() => {
    const grouped: Record<string, Application[]> = {}
    STATUS_ORDER.forEach(s => grouped[s] = [])
    initialApplications.forEach(app => grouped[app.status].push(app))
    return grouped
  }, [initialApplications])

  function handleDragStart(app: Application) {
    setDraggedApp(app)
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault()
  }

  function handleDrop(status: string) {
    if (draggedApp && draggedApp.status !== status) {
      console.log('Move', draggedApp.application_id, 'to', status)
      alert(`Move ${draggedApp.job.title} at ${draggedApp.job.company} to ${STATUS_LABELS[status]}`)
    }
    setDraggedApp(null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Applications</h1>
          <p className="text-muted-foreground">
            {initialPipeline.total} applications · {initialPipeline.action_items.length} action items due
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Application
        </Button>
      </div>

      {/* Empty State */}
      {initialPipeline.total === 0 && (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center">
            <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No applications yet</h3>
            <p className="text-muted-foreground mb-6">
              Complete the job search workflow to automatically apply to matching jobs and track your applications here.
            </p>
            <Link href="/workflow">
              <Button size="lg">
                <Sparkles className="mr-2 h-4 w-4" />
                Start Job Search Workflow
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Action Items Banner */}
      {initialPipeline.action_items.length > 0 && (
        <Card className="border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200 mb-2">
              <Calendar className="h-4 w-4" />
              <span className="font-medium">{initialPipeline.action_items.length} action items due this week</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {initialPipeline.action_items.slice(0, 5).map(item => (
                <Badge key={`${item.application_id}-${item.type}`} variant="secondary" className="gap-1">
                  {item.title}
                  <span className="text-xs bg-yellow-200 dark:bg-yellow-800 px-1.5 rounded">
                    {formatRelativeTime(item.due)}
                  </span>
                </Badge>
              ))}
              {initialPipeline.action_items.length > 5 && (
                <Badge variant="outline">+{initialPipeline.action_items.length - 5} more</Badge>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUS_ORDER.map(status => {
          const apps = appsByStatus[status] || []
          return (
            <div
              key={status}
              className="min-w-[320px] flex-shrink-0"
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(status)}
            >
              <Card>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{STATUS_LABELS[status]}</CardTitle>
                    <Badge variant="outline" className="text-xs">
                      {apps.length}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div
                    className="max-h-[600px] overflow-y-auto"
                    onDragOver={handleDragOver}
                    onDrop={() => handleDrop(status)}
                  >
                    {apps.length === 0 ? (
                      <div className="p-4 text-center text-muted-foreground text-sm">
                        Drop applications here
                      </div>
                    ) : (
                      apps.map(app => (
                        <ApplicationCard
                          key={app.application_id}
                          app={app}
                          onDragStart={handleDragStart}
                        />
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ApplicationCard({ app, onDragStart }: { app: Application; onDragStart: (app: Application) => void }) {
  const nextInterview = app.interviews.find(i => i.status === 'scheduled')
  const overdueFollowups = app.follow_ups.filter(f => f.due && !f.sent && new Date(f.due) < new Date())

  return (
    <div
      draggable
      onDragStart={() => onDragStart(app)}
      className="p-4 border-t hover:bg-muted/30 cursor-grab active:cursor-grabbing transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="font-medium truncate">{app.job.title}</p>
          <p className="text-sm text-muted-foreground truncate">{app.job.company}</p>
          <div className="flex flex-wrap gap-1 mt-2">
            {app.job.remote && <Badge variant="outline" className="text-xs">Remote</Badge>}
            {app.job.salary_min && (
              <Badge variant="outline" className="text-xs">
                ${(app.job.salary_min / 1000).toFixed(0)}k+
              </Badge>
            )}
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
              <ChevronDown className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>
              <ExternalLink className="mr-2 h-4 w-4" />
              View Job
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Edit className="mr-2 h-4 w-4" />
              Edit Application
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <Calendar className="mr-2 h-4 w-4" />
              Schedule Interview
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Mail className="mr-2 h-4 w-4" />
              Send Follow-up
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Withdraw
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {nextInterview && (
        <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-blue-800 dark:text-blue-200">
            <Calendar className="h-3.5 w-3.5" />
            <span>{nextInterview.type} - {formatRelativeTime(nextInterview.date)}</span>
          </div>
        </div>
      )}

      {overdueFollowups.length > 0 && (
        <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-yellow-800 dark:text-yellow-200">
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{overdueFollowups.length} overdue follow-up(s)</span>
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <span>Applied: {formatRelativeTime(app.created_at)}</span>
        {app.contacts.length > 0 && (
          <>
            <span>·</span>
            <span>{app.contacts[0].name}</span>
          </>
        )}
      </div>
    </div>
  )
}