'use client'

import { useState } from 'react'
import { Resume, ParsedResumeContent, AISuggestion, ExperienceEntry, SkillCategory, ProjectEntry, EducationEntry, CertificationEntry } from '@/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn, formatDate } from '@/lib/utils'
import { incrementVersion } from '@/lib/mock-data'
import {
  Sparkles,
  Brain,
  Save,
  Download,
  Upload,
  Plus,
  Minus,
  Edit2,
  CheckCircle,
  XCircle,
  ArrowUp,
  ArrowDown,
  Copy,
  RefreshCw,
  Zap,
  Target,
  FileText,
  Loader2,
  GraduationCap,
  GitBranch,
  Briefcase,
  FolderKanban,
  Award,
  Code,
} from 'lucide-react'

interface ResumeEditorClientProps {
  initialActiveResume: Resume | null
  initialResumes: Resume[]
}

const AGENT_TYPES = [
  { id: 'ats_optimizer', name: 'ATS Optimizer', icon: Target, desc: 'Optimize keywords, formatting, and structure for ATS systems' },
  { id: 'content_enhancer', name: 'Content Enhancer', icon: Zap, desc: 'Rewrite bullets with stronger action verbs and quantified results' },
  { id: 'keyword_injector', name: 'Keyword Injector', icon: Brain, desc: 'Add missing keywords from target job descriptions' },
  { id: 'format_fixer', name: 'Format Fixer', icon: FileText, desc: 'Fix formatting, spacing, and structural issues' },
  { id: 'role_tailorer', name: 'Role Tailorer', icon: Sparkles, desc: 'Customize resume for specific role (Staff Eng, EM, Principal, etc.)' },
]

// Helper functions (outside component)
function generateAgentSuggestions(agentId: string, content?: ParsedResumeContent): AISuggestion[] {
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
      { id: `rt_${Date.now()}_1`, type: 'improve', section: 'Summary', original: content?.basics.summary || '', suggested: 'Staff/Principal Engineer summary emphasizing technical leadership, architecture, and platform impact', reason: 'Tailored for Staff+ individual contributor roles', priority: 'high', applied: false },
    ],
  }
  return baseSuggestions[agentId] || []
}

export default function ResumeEditorClient({ initialActiveResume, initialResumes }: ResumeEditorClientProps) {
  const [resume, setResume] = useState<Resume | null>(initialActiveResume)
  const [resumes, setResumes] = useState<Resume[]>(initialResumes)
  const [activeTab, setActiveTab] = useState<'edit' | 'agents' | 'preview' | 'versions'>('edit')
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [agentRunning, setAgentRunning] = useState(false)
  const [agentProgress, setAgentProgress] = useState(0)
  const [agentOutput, setAgentOutput] = useState<string>('')
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([])
  const [appliedSuggestions, setAppliedSuggestions] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState(false)

  // Initialize suggestions from resume
  if (resume?.ai_suggestions && suggestions.length === 0) {
    setSuggestions(resume.ai_suggestions)
  }

  function updateContent<T>(path: string, value: T) {
    setResume(prev => {
      if (!prev) return prev
      const newContent = JSON.parse(JSON.stringify(prev.parsed_content))
      const keys = path.split('.')
      let obj: any = newContent
      for (let i = 0; i < keys.length - 1; i++) {
        obj = obj[keys[i]]
      }
      obj[keys[keys.length - 1]] = value
      return { ...prev, parsed_content: newContent }
    })
  }

  function addExperience() {
    const newExp: ExperienceEntry = {
      id: `exp_${Date.now()}`,
      title: '',
      company: '',
      location: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      current: true,
      highlights: [''],
      technologies: [],
    }
    setResume(prev => prev ? { ...prev, parsed_content: { ...prev.parsed_content, experience: [...prev.parsed_content.experience, newExp] } } : prev)
  }

  function removeExperience(id: string) {
    setResume(prev => prev ? { ...prev, parsed_content: { ...prev.parsed_content, experience: prev.parsed_content.experience.filter(e => e.id !== id) } } : prev)
  }

  function addHighlight(expId: string) {
    setResume(prev => {
      if (!prev) return prev
      const exp = prev.parsed_content.experience.find(e => e.id === expId)
      if (!exp) return prev
      return {
        ...prev,
        parsed_content: {
          ...prev.parsed_content,
          experience: prev.parsed_content.experience.map(e =>
            e.id === expId ? { ...e, highlights: [...e.highlights, ''] } : e
          )
        }
      }
    })
  }

  function removeHighlight(expId: string, highlightIndex: number) {
    setResume(prev => {
      if (!prev) return prev
      return {
        ...prev,
        parsed_content: {
          ...prev.parsed_content,
          experience: prev.parsed_content.experience.map(e =>
            e.id === expId ? { ...e, highlights: e.highlights.filter((_, i) => i !== highlightIndex) } : e
          )
        }
      }
    })
  }

  function addSkillCategory() {
    setResume(prev => prev ? {
      ...prev,
      parsed_content: {
        ...prev.parsed_content,
        skills: [...prev.parsed_content.skills, { category: '', skills: [] }]
      }
    } : prev)
  }

  function runAgent(agentId: string) {
    setSelectedAgent(agentId)
    setAgentRunning(true)
    setAgentProgress(0)
    setAgentOutput('')

    const agent = AGENT_TYPES.find(a => a.id === agentId)
    if (!agent) return

    // Simulate agent work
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
        // Generate mock suggestions based on agent
        const newSuggestions = generateAgentSuggestions(agentId, resume?.parsed_content)
        setSuggestions(prev => [...prev, ...newSuggestions])
        setResume(prev => prev ? {
          ...prev,
          ai_suggestions: [...(prev.ai_suggestions || []), ...newSuggestions]
        } : prev)
      }
    }, 800)
  }

  function applySuggestion(suggestion: AISuggestion) {
    setAppliedSuggestions(prev => new Set([...prev, suggestion.id]))
    setSuggestions(prev => prev.map(s => s.id === suggestion.id ? { ...s, applied: true } : s))
    setResume(prev => prev ? {
      ...prev,
      ai_suggestions: prev.ai_suggestions?.map(s => s.id === suggestion.id ? { ...s, applied: true } : s)
    } : prev)

    // Apply the actual change (mock)
    if (suggestion.section === 'Summary' && suggestion.type === 'improve') {
      updateContent('basics.summary', suggestion.suggested)
    }
  }

  function saveResume() {
    setSaving(true)
    setTimeout(() => {
      const updatedResume = resume ? { ...resume, version: incrementVersion(resume.version) } : null
      if (updatedResume) {
        setResumes(prev => [updatedResume, ...prev.filter(r => r.id !== updatedResume.id)])
        setResume(updatedResume)
        alert('Resume saved successfully!')
      }
      setSaving(false)
    }, 1000)
  }

  function createNewVersion() {
    if (!resume) return
    const newVersion: Resume = {
      ...resume,
      id: `resume_${Date.now()}`,
      version: incrementVersion(resume.version),
      uploaded_at: new Date().toISOString(),
      is_active: true,
    }
    setResumes(prev => prev.map(r => ({ ...r, is_active: false })))
    setResumes(prev => [newVersion, ...prev])
    setResume(newVersion)
  }

  function downloadResume() {
    if (!resume) return
    const data = JSON.stringify(resume.parsed_content, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${resume.name}_v${resume.version}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Main component render logic
  if (!resume) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Resume Editor</h1>
          <p className="text-muted-foreground">Upload a resume first to start editing with AI agents</p>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No active resume</h3>
            <p className="text-muted-foreground mb-4">Go to the Resume page to upload or select a resume</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            AI Resume Editor
          </h1>
          <p className="text-muted-foreground">{resume.name} v{resume.version} · {resume.file_name}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={downloadResume}>
            <Download className="mr-2 h-4 w-4" />
            Export JSON
          </Button>
          <Button variant="outline" onClick={createNewVersion}>
            <Plus className="mr-2 h-4 w-4" />
            New Version
          </Button>
          <Button onClick={saveResume} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="edit">
            Edit Content
          </TabsTrigger>
          <TabsTrigger value="agents">
            AI Agents
          </TabsTrigger>
          <TabsTrigger value="preview">
            Preview
          </TabsTrigger>
          <TabsTrigger value="versions">
            Versions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="edit" className="space-y-6">
          {/* Basics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FileText className="h-5 w-5" /> Basics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input value={resume.parsed_content.basics.name} onChange={e => updateContent('basics.name', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" value={resume.parsed_content.basics.email} onChange={e => updateContent('basics.email', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={resume.parsed_content.basics.phone} onChange={e => updateContent('basics.phone', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input value={resume.parsed_content.basics.location} onChange={e => updateContent('basics.location', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>LinkedIn</Label>
                  <Input value={resume.parsed_content.basics.linkedin} onChange={e => updateContent('basics.linkedin', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>GitHub</Label>
                  <Input value={resume.parsed_content.basics.github} onChange={e => updateContent('basics.github', e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Professional Summary</Label>
                <Textarea
                  value={resume.parsed_content.basics.summary}
                  onChange={e => updateContent('basics.summary', e.target.value)}
                  rows={4}
                  className="font-mono text-sm"
                />
              </div>
            </CardContent>
          </Card>

          {/* Experience */}
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex items-center gap-2"><Briefcase className="h-5 w-5" /> Experience</CardTitle>
              <Button variant="outline" size="sm" onClick={addExperience}>
                <Plus className="mr-2 h-4 w-4" />
                Add Position
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {resume.parsed_content.experience.map((exp, expIndex) => (
                <div key={exp.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Position {expIndex + 1}</h4>
                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => removeExperience(exp.id)}>
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input value={exp.title} onChange={e => updateExperience(exp.id, 'title', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Company</Label>
                      <Input value={exp.company} onChange={e => updateExperience(exp.id, 'company', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>Location</Label>
                      <Input value={exp.location} onChange={e => updateExperience(exp.id, 'location', e.target.value)} />
                    </div>
                  </div>
                  <div className="grid gap-4 md:grid-cols-4">
                    <div className="space-y-2">
                      <Label>Start Date</Label>
                      <Input type="date" value={exp.start_date} onChange={e => updateExperience(exp.id, 'start_date', e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label>End Date</Label>
                      <Input type="date" value={exp.end_date} onChange={e => updateExperience(exp.id, 'end_date', e.target.value)} disabled={exp.current} />
                    </div>
                    <div className="space-y-2 flex items-end">
                      <Label>Current</Label>
                      <input
                        type="checkbox"
                        checked={exp.current}
                        onChange={e => updateExperience(exp.id, 'current', e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Technologies (comma-separated)</Label>
                    <Input
                      value={exp.technologies.join(', ')}
                      onChange={e => updateExperience(exp.id, 'technologies', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Highlights (one per line)</Label>
                    <div className="space-y-2">
                      {exp.highlights.map((highlight, hIndex) => (
                        <div key={hIndex} className="flex gap-2">
                          <Textarea
                            value={highlight}
                            onChange={e => updateHighlight(exp.id, hIndex, e.target.value)}
                            rows={2}
                            className="flex-1 font-mono text-sm"
                          />
                          <Button variant="ghost" size="icon" className="text-red-500 mt-8" onClick={() => removeHighlight(exp.id, hIndex)}>
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <Button variant="outline" size="sm" onClick={() => addHighlight(exp.id)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Highlight
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Skills */}
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex items-center gap-2"><Code className="h-5 w-5" /> Skills</CardTitle>
              <Button variant="outline" size="sm" onClick={addSkillCategory}>
                <Plus className="mr-2 h-4 w-4" />
                Add Category
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {resume.parsed_content.skills.map((cat, catIndex) => (
                <div key={cat.category || catIndex} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="space-y-2 flex-1">
                      <Label>Category</Label>
                      <Input
                        value={cat.category}
                        onChange={e => updateSkillCategory(catIndex, 'category', e.target.value)}
                      />
                    </div>
                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => removeSkillCategory(catIndex)}>
                      <XCircle className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    <Label>Skills (comma-separated)</Label>
                    <Input
                      value={cat.skills.join(', ')}
                      onChange={e => updateSkillCategory(catIndex, 'skills', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Projects */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><FolderKanban className="h-5 w-5" /> Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Project editing UI would go here (similar to experience)</p>
            </CardContent>
          </Card>

          {/* Education & Certifications */}
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><GraduationCap className="h-5 w-5" /> Education</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Education editing UI would go here</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Award className="h-5 w-5" /> Certifications</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Certification editing UI would go here</p>
              </CardContent>
            </Card>
          </div>
          </TabsContent>

        <TabsContent value="agents" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Brain className="h-5 w-5" /> AI Resume Agents</CardTitle>
              <CardDescription>Run specialized AI agents to optimize your resume for specific goals</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {AGENT_TYPES.map(agent => (
                  <Card key={agent.id} className={cn('cursor-pointer transition-all', selectedAgent === agent.id && 'border-primary')}>
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-primary/10 p-2">
                          <agent.icon className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium">{agent.name}</h4>
                          <p className="text-sm text-muted-foreground">{agent.desc}</p>
                        </div>
                      </div>
                      <Button
                        variant={selectedAgent === agent.id ? 'default' : 'outline'}
                        className="mt-4 w-full"
                        onClick={() => runAgent(agent.id)}
                        disabled={agentRunning}
                      >
                        {agentRunning && selectedAgent === agent.id ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Running... {agentProgress}%
                          </>
                        ) : (
                          'Run Agent'
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {agentRunning && selectedAgent && (
                <Card className="bg-muted/50">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" /> Agent Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-2 bg-muted rounded-full overflow-hidden mb-2">
                      <div className="h-full bg-primary transition-all duration-300" style={{ width: `${agentProgress}%` }} />
                    </div>
                    <pre className="bg-muted p-4 rounded text-sm font-mono max-h-40 overflow-auto">{agentOutput}</pre>
                  </CardContent>
                </Card>
              )}

              {suggestions.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5" /> Generated Suggestions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {suggestions.map((suggestion, i) => (
                      <Card key={suggestion.id} className={cn('border-l-4', appliedSuggestions.has(suggestion.id) && 'bg-green-50 dark:bg-green-900/10')}>
                        <CardContent className="space-y-3 pt-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Badge variant={suggestion.type === 'keyword' ? 'tier1' : suggestion.type === 'improve' ? 'tier2' : 'outline'}>
                                {suggestion.type}
                              </Badge>
                              <Badge variant={suggestion.priority === 'high' ? 'destructive' : suggestion.priority === 'medium' ? 'tier2' : 'outline'}>
                                {suggestion.priority}
                              </Badge>
                              <Badge variant="outline">{suggestion.section}</Badge>
                            </div>
                            {appliedSuggestions.has(suggestion.id) ? (
                              <Badge variant="tier1"><CheckCircle className="mr-1 h-3 w-3" /> Applied</Badge>
                            ) : (
                              <Button variant="outline" size="sm" onClick={() => applySuggestion(suggestion)}>
                                <CheckCircle className="mr-2 h-3 w-3" />
                                Apply
                              </Button>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{suggestion.reason}</p>
                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">Original</p>
                              <p className="text-sm bg-muted p-2 rounded font-mono">{suggestion.original || '(new)'}</p>
                            </div>
                            <div className="space-y-1">
                              <p className="text-xs text-muted-foreground">Suggested</p>
                              <p className="text-sm bg-green-50 dark:bg-green-900/20 p-2 rounded font-mono">{suggestion.suggested}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
          </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Live Preview</CardTitle>
              <CardDescription>How your resume will look when rendered</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="prose max-w-none p-6 bg-white dark:bg-gray-900 rounded border" style={{ fontFamily: 'system-ui' }}>
                <h1 className="text-2xl font-bold text-center mb-1">{resume.parsed_content.basics.name}</h1>
                <p className="text-center text-muted-foreground mb-4">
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
                        <p className="text-muted-foreground">{formatDate(exp.start_date)} - {exp.current ? 'Present' : formatDate(exp.end_date)}</p>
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
            </CardContent>
          </Card>
          </TabsContent>

        <TabsContent value="versions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Version History</CardTitle>
              <CardDescription>Manage and compare resume versions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {resumes.map((r, i) => (
                  <div key={r.id} className={cn('flex items-center justify-between p-4 rounded-lg border', r.is_active && 'bg-primary/5 border-primary/50')}>
                    <div className="flex items-center gap-4">
                      <span className="text-2xl font-bold text-muted-foreground">v{r.version}</span>
                      <div>
                        <p className="font-medium">{r.name}</p>
                        <p className="text-sm text-muted-foreground">Uploaded {formatDate(r.uploaded_at)} · {r.file_type.toUpperCase()} · {r.file_size} bytes</p>
                      </div>
                      {r.ats_score && (
                        <Badge className={cn('ml-4', r.ats_score.overall >= 80 ? 'tier1' : r.ats_score.overall >= 60 ? 'tier2' : 'destructive')}>
                          ATS: {r.ats_score.overall}%
                        </Badge>
                      )}
                      {r.is_active && <Badge variant="tier1" className="ml-4">Active</Badge>}
                    </div>
                    <div className="flex items-center gap-2">
                      {!r.is_active && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setResume(r);
                            setResumes(prev => prev.map(x => ({ ...x, is_active: x.id === r.id })));
                          }}
                        >
                          Activate
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => alert('Compare feature coming soon')}>
                        <GitBranch className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          </TabsContent>

      </Tabs>
    </div>
  )
}

// Helper functions for inline editing (mock implementations)
function updateExperience(expId: string, field: string, value: any) {
  console.log('Update experience', expId, field, value)
}

function updateHighlight(expId: string, index: number, value: string) {
  console.log('Update highlight', expId, index, value)
}

function updateSkillCategory(catIndex: number, field: string, value: any) {
  console.log('Update skill category', catIndex, field, value)
}

function removeSkillCategory(catIndex: number) {
  console.log('Remove skill category', catIndex)
}