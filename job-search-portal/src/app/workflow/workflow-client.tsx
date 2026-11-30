'use client'

import { useState, useEffect } from 'react'
import { Stepper, Step } from '@/components/ui/stepper'
import {
  Upload,
  FileCheck,
  Brain,
  Save,
  Download,
  Search,
  Send,
  Kanban,
  GraduationCap,
  Handshake,
  DollarSign,
  CheckCircle,
  AlertCircle,
  Clock,
  ArrowRight,
  Sparkles,
  Target,
  Zap,
  FileText,
  Briefcase,
  Users,
  TrendingUp,
  Shield,
  Bell,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { cn, formatDate } from '@/lib/utils'
import { Resume, ParsedResumeContent, ATSScore, AISuggestion } from '@/types'
import { ResumeUpload } from './components/resume-upload'
import { ATSScoreDisplay } from './components/ats-score-display'
import { AIResumeEditor } from './components/ai-resume-editor'
import { JobSearchPanel } from './components/job-search-panel'
import { ApplicationTracker } from './components/application-tracker'
import { InterviewPrepPanel } from './components/interview-prep-panel'
import { NegotiationPanel } from './components/negotiation-panel'

const WORKFLOW_STEPS: Step[] = [
  {
    id: 'upload',
    label: 'Upload Resume',
    description: 'Upload your resume (PDF, DOCX, TXT)',
    icon: <Upload className="w-5 h-5" />,
  },
  {
    id: 'ats',
    label: 'ATS Analysis',
    description: 'Get ATS score & improvement suggestions',
    icon: <FileCheck className="w-5 h-5" />,
  },
  {
    id: 'edit',
    label: 'AI Enhancement',
    description: 'Optimize with AI agents & download',
    icon: <Brain className="w-5 h-5" />,
  },
  {
    id: 'search',
    label: 'Job Search',
    description: 'Find matching jobs across portals',
    icon: <Search className="w-5 h-5" />,
  },
  {
    id: 'apply',
    label: 'Auto Apply',
    description: 'Apply to selected jobs automatically',
    icon: <Send className="w-5 h-5" />,
  },
  {
    id: 'track',
    label: 'Track Apps',
    description: 'Manage application pipeline',
    icon: <Kanban className="w-5 h-5" />,
  },
  {
    id: 'prep',
    label: 'Interview Prep',
    description: 'Get personalized prep materials',
    icon: <GraduationCap className="w-5 h-5" />,
  },
  {
    id: 'negotiate',
    label: 'Negotiate',
    description: 'Analyze offers & negotiate salary',
    icon: <Handshake className="w-5 h-5" />,
  },
]

interface WorkflowState {
  currentStep: string
  resume: Resume | null
  atsScore: ATSScore | null
  aiSuggestions: AISuggestion[]
  matchedJobs: any[]
  applications: any[]
  selectedJobs: string[]
  interviewPrep: any
  offers: any[]
}

const STEP_ORDER = WORKFLOW_STEPS.map(s => s.id)

export default function WorkflowClient() {
  const [state, setState] = useState<WorkflowState>({
    currentStep: 'upload',
    resume: null,
    atsScore: null,
    aiSuggestions: [],
    matchedJobs: [],
    applications: [],
    selectedJobs: [],
    interviewPrep: null,
    offers: [],
  })

  const [completedSteps, setCompletedSteps] = useState<Set<string>>(new Set())
  const [subStepProgress, setSubStepProgress] = useState(0)
  const [isNavigating, setIsNavigating] = useState(false)

  const currentIndex = STEP_ORDER.indexOf(state.currentStep)

  function goToStep(stepId: string) {
    const stepIndex = STEP_ORDER.indexOf(stepId)
    if (stepIndex <= currentIndex + 1 || completedSteps.has(stepId)) {
      setState(prev => ({ ...prev, currentStep: stepId }))
    }
  }

  function nextStep() {
    if (currentIndex < STEP_ORDER.length - 1) {
      setIsNavigating(true)
      const nextStepId = STEP_ORDER[currentIndex + 1]
      setState(prev => ({ ...prev, currentStep: nextStepId }))
      setCompletedSteps(prev => new Set([...prev, state.currentStep]))
      // Reset navigation state after transition
      setTimeout(() => setIsNavigating(false), 300)
    }
  }

  function prevStep() {
    if (currentIndex > 0) {
      setIsNavigating(true)
      setState(prev => ({ ...prev, currentStep: STEP_ORDER[currentIndex - 1] }))
      setTimeout(() => setIsNavigating(false), 300)
    }
  }

  function handleResumeUpload(resume: Resume) {
    setState(prev => ({ ...prev, resume }))
    // Auto-advance to ATS analysis
    setTimeout(() => nextStep(), 500)
  }

  function handleATSComplete(score: ATSScore, suggestions: AISuggestion[]) {
    setState(prev => ({ ...prev, atsScore: score, aiSuggestions: suggestions }))
    setCompletedSteps(prev => new Set([...prev, 'ats']))
    setSubStepProgress(0)
  }

  function handleResumeSave(resume: Resume) {
    setState(prev => ({ ...prev, resume }))
    setCompletedSteps(prev => new Set([...prev, 'edit']))
  }

  function handleJobsFound(jobs: any[]) {
    setState(prev => ({ ...prev, matchedJobs: jobs }))
    setCompletedSteps(prev => new Set([...prev, 'search']))
  }

  function handleJobSelection(jobIds: string[]) {
    setState(prev => ({ ...prev, selectedJobs: jobIds }))
  }

  function handleApplicationsSubmitted(apps: any[]) {
    setState(prev => ({ ...prev, applications: apps }))
    setCompletedSteps(prev => new Set([...prev, 'apply']))
    nextStep()
  }

  function handleInterviewPrepReady(prep: any) {
    setState(prev => ({ ...prev, interviewPrep: prep }))
    setCompletedSteps(prev => new Set([...prev, 'prep']))
  }

  function handleOfferReceived(offer: any) {
    setState(prev => ({ ...prev, offers: [...prev.offers, offer] }))
    setCompletedSteps(prev => new Set([...prev, 'negotiate']))
  }

  const stepsWithStatus = WORKFLOW_STEPS.map(step => ({
    ...step,
    completed: completedSteps.has(step.id),
    active: step.id === state.currentStep,
    disabled: STEP_ORDER.indexOf(step.id) > currentIndex + 1 && !completedSteps.has(step.id),
  }))

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Job Search Workflow</h1>
                <p className="text-sm text-muted-foreground">Complete your job search journey in 8 steps</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {state.resume && (
                <Badge variant="outline" className="gap-1">
                  <FileText className="w-3 h-3" />
                  {state.resume.name} v{state.resume.version}
                </Badge>
              )}
              {state.atsScore && (
                <Badge
                  variant={state.atsScore.overall >= 80 ? 'default' : state.atsScore.overall >= 60 ? 'secondary' : 'destructive'}
                  className="gap-1"
                >
                  <Target className="w-3 h-3" />
                  ATS: {state.atsScore.overall}%
                </Badge>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Progress Stepper */}
      <section className="py-6 px-4">
        <div className="container mx-auto max-w-7xl">
          <Stepper
            steps={stepsWithStatus}
            currentStep={state.currentStep}
            onStepClick={goToStep}
            variant="horizontal"
            showDescriptions
            subStepProgress={state.currentStep === 'ats' ? subStepProgress : 0}
          />
          {/* Step Title */}
          <div className="mt-4 text-center">
            <h2 className="text-2xl font-bold">
              Step {currentIndex + 1} of {STEP_ORDER.length}:{' '}
              <span className="text-primary">{WORKFLOW_STEPS[currentIndex].label}</span>
            </h2>
            <p className="text-muted-foreground mt-1">{WORKFLOW_STEPS[currentIndex].description}</p>
          </div>
        </div>
      </section>

      {/* Step Content */}
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="animate-fade-in">

          {/* Step Panels */}
          <div className="space-y-6">
            {state.currentStep === 'upload' && (
              <ResumeUpload
                onUpload={handleResumeUpload}
                existingResume={state.resume}
              />
            )}

            {state.currentStep === 'ats' && (
              <ATSScoreDisplay
                resume={state.resume}
                atsScore={state.atsScore}
                aiSuggestions={state.aiSuggestions}
                onComplete={handleATSComplete}
                onProgress={setSubStepProgress}
                onNext={nextStep}
              />
            )}

            {state.currentStep === 'edit' && (
              <AIResumeEditor
                resume={state.resume}
                aiSuggestions={state.aiSuggestions}
                onSave={handleResumeSave}
                onNext={nextStep}
              />
            )}

            {state.currentStep === 'search' && (
              <JobSearchPanel
                resume={state.resume}
                matchedJobs={state.matchedJobs}
                onJobsFound={handleJobsFound}
                onNext={nextStep}
              />
            )}

            {state.currentStep === 'apply' && (
              <ApplicationTracker
                resume={state.resume}
                matchedJobs={state.matchedJobs}
                selectedJobs={state.selectedJobs}
                applications={state.applications}
                onJobSelection={handleJobSelection}
                onSubmit={handleApplicationsSubmitted}
              />
            )}

            {state.currentStep === 'track' && (
              <ApplicationTracker
                resume={state.resume}
                matchedJobs={state.matchedJobs}
                selectedJobs={state.selectedJobs}
                applications={state.applications}
                onJobSelection={handleJobSelection}
                onSubmit={handleApplicationsSubmitted}
                viewOnly
              />
            )}

            {state.currentStep === 'prep' && (
              <InterviewPrepPanel
                resume={state.resume}
                applications={state.applications}
                interviewPrep={state.interviewPrep}
                onReady={handleInterviewPrepReady}
              />
            )}

            {state.currentStep === 'negotiate' && (
              <NegotiationPanel
                resume={state.resume}
                offers={state.offers}
                onOfferReceived={handleOfferReceived}
              />
            )}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentIndex === 0 || isNavigating}
              className="gap-2"
              aria-label="Previous step"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>{currentIndex + 1} / {STEP_ORDER.length}</span>
            </div>

            <Button
              onClick={nextStep}
              disabled={
                isNavigating ||
                currentIndex === STEP_ORDER.length - 1 ||
                (state.currentStep === 'ats' && !state.atsScore) ||
                (state.currentStep === 'edit' && !state.resume) ||
                (state.currentStep === 'search' && state.matchedJobs.length === 0) ||
                (state.currentStep === 'apply' && state.selectedJobs.length === 0)
              }
              className="gap-2"
              aria-label={
                isNavigating
                  ? 'Loading...'
                  : currentIndex === STEP_ORDER.length - 1
                  ? 'Complete workflow'
                  : state.currentStep === 'ats' && !state.atsScore
                  ? 'Complete ATS analysis first'
                  : state.currentStep === 'edit' && !state.resume
                  ? 'Save resume first'
                  : state.currentStep === 'search' && state.matchedJobs.length === 0
                  ? 'Search for jobs first'
                  : state.currentStep === 'apply' && state.selectedJobs.length === 0
                  ? 'Select jobs to apply'
                  : 'Next step'
              }
            >
              {isNavigating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading...
                </>
              ) : currentIndex === STEP_ORDER.length - 1 ? (
                <>
                  Complete
                  <CheckCircle className="w-4 h-4" />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      </main>

      {/* Completion Modal */}
      {currentIndex === STEP_ORDER.length - 1 && completedSteps.size >= STEP_ORDER.length - 1 && (
        <CompletionModal
          resume={state.resume}
          applications={state.applications}
          offers={state.offers}
          onClose={() => setState(prev => ({ ...prev, currentStep: 'track' }))}
        />
      )}
    </div>
  )
}

function CompletionModal({
  resume,
  applications,
  offers,
  onClose,
}: {
  resume: Resume | null
  applications: any[]
  offers: any[]
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-background rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-slide-up">
        <div className="p-8 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
          </div>
          <h3 className="text-2xl font-bold mb-2">Workflow Complete! 🎉</h3>
          <p className="text-muted-foreground mb-6">
            You've completed the full job search pipeline. Here's your summary:
          </p>
          <div className="space-y-3 text-left mb-6 p-4 bg-muted rounded-lg">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Resume Version</span>
              <span className="font-medium">{resume?.version}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Applications Submitted</span>
              <span className="font-medium">{applications.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Offers Received</span>
              <span className="font-medium">{offers.length}</span>
            </div>
            <div className="flex justify-between border-t pt-3">
              <span className="text-muted-foreground">ATS Score</span>
              <span className="font-medium text-primary">{resume?.ats_score?.overall}%</span>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Back to Tracking
            </Button>
            <Button onClick={onClose} className="flex-1">
              View Dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}