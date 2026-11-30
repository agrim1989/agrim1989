import { getApplications, getPipelineSummary } from '@/lib/data'
import ApplicationsClient from './applications-client'

export default function ApplicationsPage() {
  const applications = getApplications()
  const pipeline = getPipelineSummary()

  return <ApplicationsClient initialApplications={applications} initialPipeline={pipeline} />
}