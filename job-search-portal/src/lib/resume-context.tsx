'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react'
import { Resume, Profile } from '@/types'
import { MOCK_RESUME_CONTENT, MOCK_ATS_SCORE, MOCK_AI_SUGGESTIONS } from '@/lib/mock-data'

interface ResumeContextValue {
  resume: Resume | null
  setResume: (resume: Resume | null) => void
  resumes: Resume[]
  setResumes: (resumes: Resume[] | ((prev: Resume[]) => Resume[])) => void
  activeResumeId: string | null
  setActiveResumeId: (id: string | null) => void
  clearAll: () => void
}

const ResumeContext = createContext<ResumeContextValue | null>(null)

const STORAGE_KEY = 'job-search-resumes'
const ACTIVE_KEY = 'job-search-active-resume'

export function ResumeProvider({ children }: { children: ReactNode }) {
  const [resume, setResume] = useState<Resume | null>(null)
  const [resumes, setResumes] = useState<Resume[]>([])
  const [activeResumeId, setActiveResumeId] = useState<string | null>(null)
  const [initialized, setInitialized] = useState(false)

  // Initialize from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      const activeId = localStorage.getItem(ACTIVE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        setResumes(parsed)
        if (activeId) {
          setActiveResumeId(activeId)
          const active = parsed.find((r: Resume) => r.id === activeId)
          if (active) setResume(active)
        } else if (parsed.length > 0) {
          setResume(parsed[0])
          setActiveResumeId(parsed[0].id)
        }
      }
    } catch (e) {
      console.error('Failed to load resume state:', e)
    } finally {
      setInitialized(true)
    }
  }, [])

  // Persist to localStorage
  useEffect(() => {
    if (!initialized) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes))
  }, [resumes, initialized])

  useEffect(() => {
    if (!initialized) return
    if (activeResumeId) {
      localStorage.setItem(ACTIVE_KEY, activeResumeId)
    } else {
      localStorage.removeItem(ACTIVE_KEY)
    }
  }, [activeResumeId, initialized])

  const clearAll = () => {
    setResumes([])
    setResume(null)
    setActiveResumeId(null)
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(ACTIVE_KEY)
  }

  const setResumesWithUpdater = (newResumes: Resume[] | ((prev: Resume[]) => Resume[])) => {
    setResumes(prev => typeof newResumes === 'function' ? newResumes(prev) : newResumes)
  }

  // Memoize context value to prevent unnecessary re-renders
  const value = useMemo(() => ({
    resume,
    setResume,
    resumes,
    setResumes: setResumesWithUpdater,
    activeResumeId,
    setActiveResumeId,
    clearAll,
  }), [resume, resumes, activeResumeId])

  return (
    <ResumeContext.Provider value={value}>
      {children}
    </ResumeContext.Provider>
  )
}

export function useResume() {
  const context = useContext(ResumeContext)
  if (!context) {
    throw new Error('useResume must be used within a ResumeProvider')
  }
  return context
}

// Helper to create a mock resume from profile data
export function createMockResume(profile?: Profile): Resume {
  const now = new Date().toISOString()
  const content = MOCK_RESUME_CONTENT

  // If profile has basics, use it to customize
  if (profile?.basics) {
    content.basics = {
      ...content.basics,
      name: profile.basics.name || content.basics.name,
      email: profile.basics.email || content.basics.email,
      phone: profile.basics.phone || content.basics.phone,
      location: profile.basics.location || content.basics.location,
      linkedin: profile.basics.linkedin || content.basics.linkedin,
      github: profile.basics.github || content.basics.github,
      portfolio: profile.basics.portfolio || content.basics.portfolio,
    }
  }

  return {
    id: 'resume_mock_1',
    name: content.basics?.name || 'Agrim Sharma',
    file_name: 'Agrim_Sharma_Google_XYZ_ATS_Resume_v2.pdf',
    file_type: 'pdf',
    file_size: 123456,
    uploaded_at: now,
    version: '1.0.0',
    is_active: true,
    parsed_content: content,
    ats_score: MOCK_ATS_SCORE,
    ai_suggestions: MOCK_AI_SUGGESTIONS,
  }
}