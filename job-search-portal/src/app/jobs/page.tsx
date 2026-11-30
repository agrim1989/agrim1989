import { getMatchedJobs } from '@/lib/data'
import { Job, MatchedJobs } from '@/types'
import JobsClient from './jobs-client'

export default function JobsPage() {
  const matchedJobs = getMatchedJobs()

  return <JobsClient initialJobs={matchedJobs} />
}