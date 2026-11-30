import { getPipelineSummary, getMatchedJobs, getProfile } from '@/lib/data'
import AnalyticsClient from './analytics-client'

export default function AnalyticsPage() {
  const pipeline = getPipelineSummary()
  const matchedJobs = getMatchedJobs()
  const profile = getProfile()

  return <AnalyticsClient initialPipeline={pipeline} initialMatchedJobs={matchedJobs} initialProfile={profile} />
}