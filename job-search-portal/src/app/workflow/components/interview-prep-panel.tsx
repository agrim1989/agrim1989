'use client'

import { useState } from 'react'
import {
  GraduationCap,
  BookOpen,
  MessageSquare,
  Code,
  Brain,
  Target,
  CheckCircle,
  Loader2,
  ArrowRight,
  ChevronRight,
  Sparkles,
  FileText,
  Clock,
  AlertCircle,
  Star,
  Copy,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { Resume } from '@/types'

interface InterviewPrepPanelProps {
  resume: Resume | null
  applications: any[]
  interviewPrep: any
  onReady: (prep: any) => void
}

const PREP_SECTIONS = [
  { id: 'overview', label: 'Overview', icon: BookOpen, desc: 'Company research & role understanding' },
  { id: 'technical', label: 'Technical', icon: Code, desc: 'Coding, system design, architecture' },
  { id: 'behavioral', label: 'Behavioral', icon: MessageSquare, desc: 'STAR method, leadership stories' },
  { id: 'domain', label: 'Domain', icon: Brain, desc: 'AI/ML, Platform, Infrastructure deep-dive' },
  { id: 'questions', label: 'Questions', icon: Target, desc: 'Questions to ask interviewers' },
]

export function InterviewPrepPanel({ resume, applications, interviewPrep, onReady }: InterviewPrepPanelProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'generate' | 'practice'>('dashboard')
  const [prepSectionTab, setPrepSectionTab] = useState<'overview' | 'technical' | 'behavioral' | 'domain' | 'questions'>('overview')
  const [generating, setGenerating] = useState(false)
  const [genProgress, setGenProgress] = useState(0)
  const [prepData, setPrepData] = useState<any>(interviewPrep)
  const [selectedApp, setSelectedApp] = useState<any>(applications.find(a => a.status === 'interview') || applications[0])

  const handleGenerate = () => {
    if (!selectedApp) return
    setGenerating(true)
    setGenProgress(0)

    const interval = setInterval(() => {
      setGenProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + Math.random() * 15
      })
    }, 300)

    setTimeout(() => {
      clearInterval(interval)
      setGenProgress(100)
      const newPrep = generateInterviewPrep(resume!, selectedApp)
      setPrepData(newPrep)
      onReady(newPrep)
      setGenerating(false)
      setGenProgress(0)
      setActiveTab('dashboard')
    }, 2000)
  }

  const interviewApps = applications.filter(a => ['interview', 'screening'].includes(a.status))

  if (!resume) {
    return (
      <Card className="w-full">
        <CardContent className="py-12 text-center">
          <GraduationCap className="w-16 h-16 mx-auto text-muted-foreground/50" />
          <h3 className="text-xl font-semibold mt-4">No Resume Loaded</h3>
          <p className="text-muted-foreground">Complete previous steps to prepare for interviews</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Interview Preparation</h3>
                <p className="text-sm text-muted-foreground">
                  Generate personalized prep materials for your upcoming interviews
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {interviewApps.length > 0 && (
                <Select value={selectedApp?.id} onValueChange={id => setSelectedApp(applications.find(a => a.id === id))}>
                  <SelectTrigger className="w-[280px]">
                    <SelectValue placeholder="Select Application" />
                  </SelectTrigger>
                  <SelectContent>
                    {interviewApps.map(app => (
                      <SelectItem key={app.id} value={app.id}>
                        {app.job_title} at {app.company} ({app.status})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              {!generating && !prepData && selectedApp && (
                <Button onClick={handleGenerate} className="gap-2" size="lg">
                  <Sparkles className="w-4 h-4" />
                  Generate Prep Materials
                </Button>
              )}

              {generating && (
                <Button disabled className="gap-2" size="lg">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating... {genProgress}%
                </Button>
              )}
            </div>
          </div>

          {generating && (
            <Progress value={genProgress} className="mt-4 h-2" />
          )}

          {interviewApps.length === 0 && (
            <div className="mt-4 p-4 bg-muted/50 rounded-lg text-center">
              <AlertCircle className="w-8 h-8 mx-auto text-yellow-500 mb-2" />
              <p className="text-muted-foreground">
                No applications in interview/screening stage yet. Complete applications first.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Prep Dashboard */}
      {prepData && (
        <div className="space-y-6">
          {/* Company Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Interview Prep: {prepData.company} - {prepData.role}
              </CardTitle>
              <CardDescription>Personalized preparation materials based on your resume and the job requirements</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-4">
                <StatCard label="Company Research" value={prepData.company_research?.length || 0} unit="topics" icon={<BookOpen className="w-5 h-5" />} />
                <StatCard label="Technical Topics" value={prepData.technical?.length || 0} unit="areas" icon={<Code className="w-5 h-5" />} />
                <StatCard label="Behavioral Qs" value={prepData.behavioral?.length || 0} unit="questions" icon={<MessageSquare className="w-5 h-5" />} />
                <StatCard label="Your Questions" value={prepData.questions?.length || 0} unit="prepared" icon={<Target className="w-5 h-5" />} />
              </div>

              {/* Prep Sections Tabs */}
              <div className="flex flex-col space-y-4">
                <div className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground grid w-full grid-cols-5">
                  {PREP_SECTIONS.map(s => (
                    <Button
                      key={s.id}
                      variant={prepSectionTab === s.id ? 'default' : 'ghost'}
                      className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                      onClick={() => setPrepSectionTab(s.id as 'overview' | 'technical' | 'behavioral' | 'domain' | 'questions')}
                    >
                      <s.icon className="w-4 h-4 mr-2" />
                      {s.label}
                    </Button>
                  ))}
                </div>

                {prepSectionTab === 'overview' && (
                  <div className="pt-4">
                    <PrepSection
                      title="Company Research"
                      items={prepData.company_research}
                      icon={BookOpen}
                      emptyMsg="Company research will appear here"
                    />
                  </div>
                )}

                {prepSectionTab === 'technical' && (
                  <div className="pt-4">
                    <PrepSection
                      title="Technical Preparation"
                      items={prepData.technical}
                      icon={Code}
                      emptyMsg="Technical topics will appear here"
                    />
                  </div>
                )}

                {prepSectionTab === 'behavioral' && (
                  <div className="pt-4">
                    <PrepSection
                      title="Behavioral Questions (STAR Method)"
                      items={prepData.behavioral}
                      icon={MessageSquare}
                      emptyMsg="Behavioral questions will appear here"
                    />
                  </div>
                )}

                {prepSectionTab === 'domain' && (
                  <div className="pt-4">
                    <PrepSection
                      title="Domain Expertise"
                      items={prepData.domain}
                      icon={Brain}
                      emptyMsg="Domain-specific topics will appear here"
                    />
                  </div>
                )}

                {prepSectionTab === 'questions' && (
                  <div className="pt-4">
                    <QuestionsSection questions={prepData.questions} />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Practice Mode */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Practice Mode
              </CardTitle>
              <CardDescription>Simulate interview conditions with timed practice sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <PracticeMode prepData={prepData} />
            </CardContent>
          </Card>
        </div>
      )}

      {/* Next Step */}
      {prepData && (
        <div className="flex justify-end">
          <Button size="lg" className="gap-2">
            Continue to Negotiation
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  )
}

function PrepSection({ title, items, icon: Icon, emptyMsg }: { title: string; items: any[]; icon: any; emptyMsg: string }) {
  if (!items || items.length === 0) {
    return (
      <div className="text-center py-8">
        <Icon className="w-12 h-12 mx-auto text-muted-foreground/50" />
        <p className="text-muted-foreground mt-3">{emptyMsg}</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h4 className="font-medium flex items-center gap-2">
        <Icon className="w-5 h-5" />
        {title} ({items.length})
      </h4>
      <div className="space-y-3">
        {items.map((item, i) => (
          <Card key={i} className="border-l-4 border-primary">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-medium">{item.topic || item.question || item.title}</p>
                  {item.detail && <p className="text-sm text-muted-foreground mt-1">{item.detail}</p>}
                  {item.tips && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {item.tips.map((tip: string, ti: number) => (
                        <Badge key={ti} variant="outline" className="text-xs">{tip}</Badge>
                      ))}
                    </div>
                  )}
                  {item.star_example && (
                    <div className="mt-3 p-3 bg-muted/50 rounded">
                      <p className="text-xs font-medium text-primary mb-1">STAR Example:</p>
                      <p className="text-sm">{item.star_example}</p>
                    </div>
                  )}
                </div>
                <Button variant="ghost" size="icon"><Copy className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function QuestionsSection({ questions }: { questions: any[] }) {
  if (!questions || questions.length === 0) {
    return (
      <div className="text-center py-8">
        <Target className="w-12 h-12 mx-auto text-muted-foreground/50" />
        <p className="text-muted-foreground mt-3">Questions to ask will appear here</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <h4 className="font-medium flex items-center gap-2">
        <Target className="w-5 h-5" />
        Questions to Ask Interviewers ({questions.length})
      </h4>
      <div className="space-y-3">
        {questions.map((q, i) => (
          <Card key={i} className="border-l-4 border-green-500">
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-medium">{q.question}</p>
                  <p className="text-sm text-muted-foreground mt-1">{q.purpose}</p>
                  {q.follow_up && (
                    <p className="text-sm text-green-600 dark:text-green-400 mt-2 flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      Follow-up: {q.follow_up}
                    </p>
                  )}
                </div>
                <Button variant="ghost" size="icon"><Copy className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function PracticeMode({ prepData }: { prepData: any }) {
  const [mode, setMode] = useState<'technical' | 'behavioral' | 'mixed'>('mixed')
  const [timer, setTimer] = useState(30 * 60)
  const [running, setRunning] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])

  const allQuestions = [
    ...(prepData.technical?.map((t: any) => ({ type: 'technical', ...t })) || []),
    ...(prepData.behavioral?.map((b: any) => ({ type: 'behavioral', ...b })) || []),
  ].filter(q => mode === 'mixed' || q.type === mode)

  const question = allQuestions[currentQuestion]

  return (
    <div className="space-y-6">
      {/* Mode Selector */}
      <div className="flex gap-2">
        {(['mixed', 'technical', 'behavioral'] as const).map(m => (
          <Button
            key={m}
            variant={mode === m ? 'default' : 'outline'}
            onClick={() => { setMode(m); setCurrentQuestion(0); }}
            className="capitalize"
          >
            {m}
          </Button>
        ))}
      </div>

      {/* Timer */}
      <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center">
            <Clock className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Time Remaining</p>
            <p className="text-3xl font-mono font-bold tabular-nums text-primary">
              {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant={running ? 'destructive' : 'default'} onClick={() => setRunning(!running)} className="gap-2">
            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {running ? 'Pause' : 'Start'}
          </Button>
          <Button variant="outline" onClick={() => { setTimer(30 * 60); setRunning(false); }}>Reset</Button>
        </div>
      </div>

      {/* Question */}
      {question ? (
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Badge variant={question.type === 'technical' ? 'default' : 'secondary'}>
                {question.type}
              </Badge>
              <span className="text-sm text-muted-foreground">Question {currentQuestion + 1} of {allQuestions.length}</span>
            </div>
            <p className="text-lg font-medium mb-4">{question.topic || question.question || question.title}</p>
            {question.detail && <p className="text-muted-foreground mb-4">{question.detail}</p>}
            <textarea
              className="w-full min-h-[150px] p-4 border rounded-lg bg-background focus:ring-2 focus:ring-primary"
              placeholder="Type your answer here..."
              onChange={e => { const a = [...answers]; a[currentQuestion] = e.target.value; setAnswers(a); }}
              value={answers[currentQuestion] || ''}
            />
            <div className="flex justify-between mt-4">
              <Button variant="outline" onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))} disabled={currentQuestion === 0}>
                Previous
              </Button>
              <Button onClick={() => setCurrentQuestion(Math.min(allQuestions.length - 1, currentQuestion + 1))} disabled={currentQuestion === allQuestions.length - 1}>
                Next
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="text-center py-8">
          <CheckCircle className="w-12 h-12 mx-auto text-green-500" />
          <p className="mt-3 font-medium">No questions available for this mode</p>
        </div>
      )}

      {/* Progress */}
      <div className="flex items-center gap-4">
        <Progress value={allQuestions.length > 0 ? ((currentQuestion + 1) / allQuestions.length) * 100 : 0} className="flex-1 h-2" />
        <span className="text-sm text-muted-foreground w-20 text-right">
          {Math.round(allQuestions.length > 0 ? ((currentQuestion + 1) / allQuestions.length) * 100 : 0)}%
        </span>
      </div>
    </div>
  )
}

function StatCard({ label, value, unit, icon }: { label: string; value: number; unit: string; icon: any }) {
  return (
    <div className="text-center p-4 bg-muted/50 rounded-lg">
      <div className="w-10 h-10 rounded-lg bg-primary/10 mx-auto mb-2 flex items-center justify-center text-primary">
        {icon}
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label} ({unit})</p>
    </div>
  )
}

// Icons for practice mode
function Play({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3" /></svg>
}
function Pause({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" /></svg>
}

function generateInterviewPrep(resume: Resume, app: any) {
  return {
    company: app.company,
    role: app.job_title,
    company_research: [
      { topic: `${app.company} Engineering Culture`, detail: 'Known for engineering excellence, open source contributions, and developer-first mindset', tips: ['Engineering blog', 'Open source projects', 'Tech talks'] },
      { topic: 'Recent Technical Challenges', detail: 'Scaling infrastructure, ML platform development, developer experience improvements', tips: ['Recent blog posts', 'Conference talks', 'GitHub repos'] },
      { topic: 'Team Structure', detail: 'Cross-functional squads, platform teams, infrastructure groups', tips: ['Org structure', 'Team topologies', 'Communication patterns'] },
    ],
    technical: [
      { topic: 'System Design: Scalable Platform Architecture', detail: 'Design a platform serving 500+ engineers with self-service capabilities', tips: ['Kubernetes operators', 'GitOps', 'Service mesh', 'API gateway'], star_example: 'At Capgemini, I designed a platform serving 500+ engineers... (Situation) → Built Kubernetes operator framework (Task) → Reduced deployment complexity 70% (Action) → 10x deployment frequency (Result)' },
      { topic: 'MLOps & GenAI Infrastructure', detail: 'LLM training pipelines, model serving, RAG systems, fine-tuning workflows', tips: ['Kubeflow', 'MLflow', 'BentoML', 'vLLM', 'Ray'], star_example: 'Built SurgeryView.ai ML platform processing 2GB videos... (Situation) → Implemented RAG with LangChain (Task) → Sub-2s P99 for 10K daily queries (Action) → 40min→6min inference (Result)' },
      { topic: 'Kubernetes & Cloud Native', detail: 'Operator patterns, CRDs, controllers, multi-cluster management', tips: ['Controller-runtime', 'Helm', 'ArgoCD', 'Cluster API'], star_example: 'Designed Kubernetes operator framework at Tech Mahindra... (Situation) → Built custom controllers (Task) → 70% reduction in deployment complexity (Action) → 200+ services on GitOps (Result)' },
    ],
    behavioral: [
      { question: 'Tell me about a time you led a major technical migration', topic: 'Technical Leadership', detail: 'Focus on planning, stakeholder management, risk mitigation', tips: ['STAR method', 'Quantify impact', 'Show technical depth'], star_example: 'Led monolith to microservices migration at Tech Mahindra (Situation) → Designed phased approach with 5 squads (Task) → Implemented strangler fig pattern (Action) → 10x deployment frequency, zero downtime (Result)' },
      { question: 'Describe a situation where you had to make a difficult technical trade-off', topic: 'Decision Making', detail: 'Show how you evaluate options, gather input, communicate decision', tips: ['Data-driven', 'Stakeholder alignment', 'Document decisions'], star_example: 'Chose Kubernetes over ECS for platform (Situation) → Evaluated 5 criteria with team (Task) → Presented decision doc with trade-offs (Action) → Unified platform, reduced ops overhead 40% (Result)' },
      { question: 'How do you mentor and grow senior engineers?', topic: 'People Leadership', detail: 'Career frameworks, 1:1s, stretch assignments, feedback culture', tips: ['Growth plans', 'Psychological safety', 'Technical mentorship'], star_example: 'Built career framework for 50-person org (Situation) → Defined IC/EM tracks with competencies (Task) → Quarterly growth reviews, mentorship program (Action) → 90% retention, 5 promotions in year (Result)' },
    ],
    domain: [
      { title: 'Platform Engineering Best Practices', topic: 'Internal Developer Platforms', detail: 'Self-service, golden paths, platform as product', tips: ['Team Topologies', 'Platform as Product', 'Developer Experience'] },
      { title: 'AI/ML at Scale', topic: 'Distributed Training & Serving', detail: 'Multi-node training, model parallelism, inference optimization', tips: ['DeepSpeed', 'Megatron', 'TensorRT', 'vLLM', 'Batching'] },
      { title: 'Observability & Reliability', topic: 'SLOs, SLIs, Error Budgets', detail: 'Four golden signals, distributed tracing, chaos engineering', tips: ['Prometheus', 'Grafana', 'Jaeger', 'Chaos Mesh', 'SLO dashboards'] },
    ],
    questions: [
      { question: 'How does the platform team prioritize features vs. technical debt?', purpose: 'Understand engineering culture and decision-making process', follow_up: 'Can you share a recent example?' },
      { question: 'What does the on-call rotation look like for platform engineers?', purpose: 'Gauge operational maturity and work-life balance', follow_up: 'How are incidents handled?' },
      { question: 'How do you measure developer productivity and platform adoption?', purpose: 'Show interest in metrics and continuous improvement', follow_up: 'What tools do you use for measurement?' },
      { question: 'What are the biggest technical challenges the platform team is facing this year?', purpose: 'Demonstrate strategic thinking and problem-solving mindset', follow_up: 'How can this role contribute to solving them?' },
    ],
  }
}