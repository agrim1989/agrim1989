import { getResumes, getActiveResume, getProfile } from '@/lib/data'
import ResumeClient from './resume-client'

export default function ResumePage() {
  const resumes = getResumes()
  const activeResume = getActiveResume()
  const profile = getProfile()

  return <ResumeClient initialResumes={resumes} initialActiveResume={activeResume} initialProfile={profile} />
}