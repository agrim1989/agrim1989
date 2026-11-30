import { Suspense } from 'react'
import WorkflowClient from './workflow-client'

export default function WorkflowPage() {
  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<WorkflowSkeleton />}>
        <WorkflowClient />
      </Suspense>
    </div>
  )
}

function WorkflowSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 space-y-8 animate-pulse">
      <div className="h-8 bg-muted rounded w-1/3" />
      <div className="h-20 bg-muted rounded" />
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="h-60 bg-muted rounded-lg" />
        ))}
      </div>
    </div>
  )
}