import { getActiveResume, getResumes } from '@/lib/data'
import ResumeEditorClient from './resume-editor-client'

export default function ResumeEditorPage() {
  const activeResume = getActiveResume()
  const resumes = getResumes()

  return <ResumeEditorClient initialActiveResume={activeResume} initialResumes={resumes} />
}