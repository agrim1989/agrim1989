'use client'

import { useState } from 'react'
import {
  Brain,
  Zap,
  Target,
  FileText,
  Sparkles,
  Save,
  Download,
  CheckCircle,
  Loader2,
  ArrowRight,
  ChevronRight,
  Copy,
  RefreshCw,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { cn } from '@/lib/utils'
import { Resume, AISuggestion } from '@/types'
import { incrementVersion } from '@/lib/mock-data'

interface AIResumeEditorProps {
  resume: Resume | null
  aiSuggestions: AISuggestion[]
  onSave: (resume: Resume) => void
  onNext?: () => void
}

const AGENTS = [
  { id: 'ats_optimizer', name: 'ATS Optimizer', icon: Target, desc: 'Optimize keywords, formatting, and structure for ATS systems', color: 'blue' },
  { id: 'content_enhancer', name: 'Content Enhancer', icon: Zap, desc: 'Rewrite bullets with stronger action verbs and quantified results', color: 'purple' },
  { id: 'keyword_injector', name: 'Keyword Injector', icon: Brain, desc: 'Add missing keywords from target job descriptions', color: 'green' },
  { id: 'format_fixer', name: 'Format Fixer', icon: FileText, desc: 'Fix formatting, spacing, and structural issues', color: 'orange' },
  { id: 'role_tailorer', name: 'Role Tailorer', icon: Sparkles, desc: 'Customize resume for specific role (Staff Eng, EM, Principal)', color: 'pink' },
]

export function AIResumeEditor({ resume, aiSuggestions, onSave, onNext }: AIResumeEditorProps) {
  const [activeTab, setActiveTab] = useState<'agents' | 'suggestions' | 'preview'>('agents')
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [agentRunning, setAgentRunning] = useState(false)
  const [agentProgress, setAgentProgress] = useState(0)
  const [agentOutput, setAgentOutput] = useState<string>('')
  const [appliedSuggestions, setAppliedSuggestions] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState(false)
  const [currentResume, setCurrentResume] = useState<Resume | null>(resume)

  // Update currentResume when resume prop changes
  if (resume && (!currentResume || currentResume.id !== resume.id)) {
    setCurrentResume(resume)
  }

  function runAgent(agentId: string) {
    setSelectedAgent(agentId)
    setAgentRunning(true)
    setAgentProgress(0)
    setAgentOutput('')

    const agent = AGENTS.find(a => a.id === agentId)
    if (!agent) return

    const steps = [
      'Analyzing resume content...',
      'Fetching target role requirements...',
      'Running AI optimization...',
      'Generating suggestions...',
      'Complete!',
    ]

    let step = 0
    const interval = setInterval(() => {
      setAgentProgress(prev => prev + 20)
      setAgentOutput(prev => prev + steps[step] + '\n')
      step++
      if (step >= steps.length) {
        clearInterval(interval)
        setAgentRunning(false)
        const newSuggestions = generateAgentSuggestions(agentId, currentResume?.parsed_content)
        setAppliedSuggestions(prev => {
          const next = new Set(prev)
          newSuggestions.forEach(s => next.add(s.id))
          return next
        })
      }
    }, 800)
  }

  function applySuggestion(suggestion: AISuggestion) {
    setAppliedSuggestions(prev => new Set([...prev, suggestion.id]))
  }

  function handleSave() {
    setSaving(true)
    setTimeout(() => {
      if (currentResume) {
        const updated = { ...currentResume, version: incrementVersion(currentResume.version) }
        setCurrentResume(updated)
        onSave(updated)
      }
      setSaving(false)
    }, 1000)
  }

  function downloadResume() {
    if (!currentResume) return
    const data = JSON.stringify(currentResume.parsed_content, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${currentResume.name}_v${currentResume.version}_optimized.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!currentResume) {
    return (
      <Card className="w-full">
        <CardContent className="py-12 text-center">
          <FileText className="w-16 h-16 mx-auto text-muted-foreground/50" />
          <h3 className="text-xl font-semibold mt-4">No Resume Loaded</h3>
          <p className="text-muted-foreground">Complete the ATS analysis step first</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Resume Header */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Brain className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">{currentResume.name} v{currentResume.version}</h3>
                <p className="text-sm text-muted-foreground">{currentResume.file_name} • ATS: {currentResume.ats_score?.overall}%</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={downloadResume} className="gap-2">
                <Download className="w-4 h-4" />
                Export JSON
              </Button>
              <Button onClick={handleSave} disabled={saving} className="gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="agents">
              <Brain className="w-4 h-4 mr-2" />
              AI Agents
            </TabsTrigger>
            <TabsTrigger value="suggestions">
              <Sparkles className="w-4 h-4 mr-2" />
              Suggestions ({aiSuggestions.length})
            </TabsTrigger>
            <TabsTrigger value="preview">
              <FileText className="w-4 h-4 mr-2" />
              Preview
            </TabsTrigger>
          </TabsList>

          <TabsContent value="agents" className="space-y-4 pt-4">
              <p className="text-sm text-muted-foreground">
                Run specialized AI agents to optimize your resume. Each agent focuses on a different aspect.
                Run them in sequence for best results.
              </p>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {AGENTS.map(agent => (
                  <AgentCard
                    key={agent.id}
                    agent={agent}
                    selected={selectedAgent === agent.id}
                    running={agentRunning && selectedAgent === agent.id}
                    progress={agentProgress}
                    output={agentOutput}
                    onRun={() => runAgent(agent.id)}
                  />
                ))}
              </div>

              {agentRunning && selectedAgent && (
                <AgentProgressPanel
                  agent={AGENTS.find(a => a.id === selectedAgent)!}
                  progress={agentProgress}
                  output={agentOutput}
                />
              )}
          </TabsContent>

          <TabsContent value="suggestions" className="pt-4">
            {aiSuggestions.length === 0 ? (
              <div className="text-center py-12">
                <Brain className="w-16 h-16 mx-auto text-muted-foreground/50" />
                <h4 className="text-lg font-medium mt-3">No Suggestions Yet</h4>
                <p className="text-muted-foreground">Run AI agents to generate optimization suggestions</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium">Generated Suggestions</h4>
                  <Badge variant="outline" className="gap-1">
                    <CheckCircle className="w-3 h-3" />
                    {Array.from(appliedSuggestions).length} / {aiSuggestions.length} applied
                  </Badge>
                </div>
                <div className="space-y-3">
                  {aiSuggestions.map((suggestion) => (
                    <SuggestionCard
                      key={suggestion.id}
                      suggestion={suggestion}
                      applied={appliedSuggestions.has(suggestion.id)}
                      onApply={() => applySuggestion(suggestion)}
                    />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="preview" className="pt-4">
            <ResumePreview resume={currentResume} />
          </TabsContent>
        </Tabs>
      </Card>

      {/* Next Step */}
      <div className="flex justify-end">
        <Button size="lg" onClick={onNext} className="gap-2">
          Continue to Job Search
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}

function AgentCard({
  agent,
  selected,
  running,
  progress,
  output,
  onRun,
}: {
  agent: typeof AGENTS[0]
  selected: boolean
  running: boolean
  progress: number
  output: string
  onRun: () => void
}) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
    green: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
    orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
    pink: 'bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400',
  }

  return (
    <Card
      className={cn(
        'cursor-pointer transition-all',
        selected && 'border-primary shadow-lg shadow-primary/10',
        running && 'ring-2 ring-primary'
      )}
      onClick={onRun}
    >
      <CardContent className="pt-6">
        <div className="flex items-start gap-3">
          <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', colorClasses[agent.color as keyof typeof colorClasses])}>
            <agent.icon className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium">{agent.name}</h4>
            <p className="text-sm text-muted-foreground">{agent.desc}</p>
          </div>
        </div>
        <Button
          variant={selected ? 'default' : 'outline'}
          className="mt-4 w-full"
          onClick={(e) => { e.stopPropagation(); onRun() }}
          disabled={running}
        >
          {running ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
              Running... {progress}%
            </>
          ) : (
            'Run Agent'
          )}
        </Button>
      </CardContent>
    </Card>
  )
}

function AgentProgressPanel({
  agent,
  progress,
  output,
}: {
  agent: typeof AGENTS[0]
  progress: number
  output: string
}) {
  return (
    <Card className="bg-muted/50 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          {agent.name} Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Progress value={progress} className="h-3" />
        <pre className="bg-muted p-4 rounded text-sm font-mono max-h-40 overflow-auto text-primary">
          {output}
        </pre>
      </CardContent>
    </Card>
  )
}

function SuggestionCard({
  suggestion,
  applied,
  onApply,
}: {
  suggestion: AISuggestion
  applied: boolean
  onApply: () => void
}) {
  const typeColors = {
    keyword: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    improve: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    add: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    remove: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    reformat: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  }

  const priorityColors = {
    high: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    medium: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    low: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  }

  return (
    <Card className={cn('border-l-4', applied && 'bg-green-50 dark:bg-green-900/10')}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline" className={typeColors[suggestion.type]}>
                {suggestion.type}
              </Badge>
              <Badge variant="outline" className={priorityColors[suggestion.priority]}>
                {suggestion.priority} priority
              </Badge>
              <Badge variant="outline">{suggestion.section}</Badge>
            </div>
            <p className="text-sm text-muted-foreground mb-3">{suggestion.reason}</p>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Original</p>
                <p className="text-sm bg-muted p-2 rounded font-mono">{suggestion.original || '(new)'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground">Suggested</p>
                <p className="text-sm bg-green-50 dark:bg-green-900/20 p-2 rounded font-mono">{suggestion.suggested}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {applied ? (
              <Badge variant="default" className="gap-1">
                <CheckCircle className="w-3 h-3" />
                Applied
              </Badge>
            ) : (
              <Button variant="outline" size="sm" onClick={onApply} className="gap-1">
                <CheckCircle className="w-3 h-3" />
                Apply
              </Button>
            )}
            <Button variant="ghost" size="icon">
              <Copy className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ResumePreview({ resume }: { resume: Resume }) {
  return (
    <div className="prose max-w-none p-6 bg-white dark:bg-gray-900 rounded-lg border" style={{ fontFamily: 'system-ui' }}>
      <h1 className="text-2xl font-bold text-center mb-1">{resume.parsed_content.basics.name}</h1>
      <p className="text-center text-muted-foreground mb-6">
        {resume.parsed_content.basics.email} · {resume.parsed_content.basics.phone} · {resume.parsed_content.basics.location}
        {resume.parsed_content.basics.linkedin && ` · ${resume.parsed_content.basics.linkedin}`}
        {resume.parsed_content.basics.github && ` · ${resume.parsed_content.basics.github}`}
      </p>
      <div className="mb-6">
        <h2 className="text-lg font-bold border-b pb-1 mb-2">Professional Summary</h2>
        <p>{resume.parsed_content.basics.summary}</p>
      </div>
      <div className="mb-6">
        <h2 className="text-lg font-bold border-b pb-1 mb-2">Experience</h2>
        {resume.parsed_content.experience.map(exp => (
          <div key={exp.id} className="mb-4">
            <div className="flex justify-between">
              <p className="font-bold">{exp.title}</p>
              <p className="text-muted-foreground">{exp.start_date} - {exp.current ? 'Present' : exp.end_date}</p>
            </div>
            <p className="text-muted-foreground">{exp.company} · {exp.location}</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              {exp.highlights.map((h, i) => <li key={i}>{h}</li>)}
            </ul>
            {exp.technologies.length > 0 && (
              <p className="text-sm text-muted-foreground mt-2">Technologies: {exp.technologies.join(', ')}</p>
            )}
          </div>
        ))}
      </div>
      <div className="mb-6">
        <h2 className="text-lg font-bold border-b pb-1 mb-2">Skills</h2>
        <div className="flex flex-wrap gap-2">
          {resume.parsed_content.skills.flatMap(cat => cat.skills).map((skill, i) => (
            <Badge key={i} variant="secondary">{skill}</Badge>
          ))}
        </div>
      </div>
      <div>
        <h2 className="text-lg font-bold border-b pb-1 mb-2">Projects</h2>
        {resume.parsed_content.projects.map(proj => (
          <div key={proj.id} className="mb-3">
            <p className="font-bold">{proj.name}</p>
            <p className="text-sm text-muted-foreground">{proj.description}</p>
            <div className="flex flex-wrap gap-1 mt-1">
              {proj.technologies.map((tech, i) => <Badge key={i} variant="outline" className="text-xs">{tech}</Badge>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function generateAgentSuggestions(agentId: string, content?: any): AISuggestion[] {
  const baseSuggestions: Record<string, AISuggestion[]> = {
    ats_optimizer: [
      { id: `ats_${Date.now()}_1`, type: 'keyword', section: 'Skills', original: '', suggested: 'Add: GraphQL, gRPC, Helm, Istio, Prometheus, Grafana', reason: 'High-demand platform engineering keywords missing', priority: 'high', applied: false },
      { id: `ats_${Date.now()}_2`, type: 'improve', section: 'Format', original: 'Current format', suggested: 'Use standard section headers, consistent date format, bullet points', reason: 'ATS prefers standard formatting', priority: 'high', applied: false },
    ],
    content_enhancer: [
      { id: `ce_${Date.now()}_1`, type: 'improve', section: 'Experience', original: 'Led team of 10 engineers', suggested: 'Led 10-person cross-functional engineering team (5 backend, 3 ML, 2 frontend)', reason: 'Add specificity and team composition', priority: 'high', applied: false },
      { id: `ce_${Date.now()}_2`, type: 'improve', section: 'Experience', original: 'Improved performance', suggested: 'Reduced API latency 40% (200ms→120ms P99) via caching and query optimization', reason: 'Quantify results with metrics', priority: 'high', applied: false },
    ],
    keyword_injector: [
      { id: `ki_${Date.now()}_1`, type: 'keyword', section: 'Skills', original: '', suggested: 'Kubernetes, Terraform, CI/CD, GitOps, ArgoCD, Prometheus, Grafana', reason: 'Top 10 missing keywords from target job descriptions', priority: 'high', applied: false },
    ],
    format_fixer: [
      { id: `ff_${Date.now()}_1`, type: 'reformat', section: 'Structure', original: 'Mixed bullet styles', suggested: 'Standardize all bullets: Action verb + context + metric + technology', reason: 'Consistent STAR format improves readability', priority: 'medium', applied: false },
    ],
    role_tailorer: [
      { id: `rt_${Date.now()}_1`, type: 'improve', section: 'Summary', original: content?.basics?.summary || '', suggested: 'Staff/Principal Engineer summary emphasizing technical leadership, architecture, and platform impact', reason: 'Tailored for Staff+ individual contributor roles', priority: 'high', applied: false },
    ],
  }
  return baseSuggestions[agentId] || []
}