'use client'

import { useState, useEffect } from 'react'
import { Resume, Profile } from '@/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { cn, formatDate, formatRelativeTime } from '@/lib/utils'
import {
  Upload,
  Download,
  FileText,
  CheckCircle,
  Trash2,
  Edit,
  Eye,
  Sparkles,
  AlertCircle,
  Star,
  FileQuestion,
  Briefcase,
  Code,
  FolderKanban,
  Award,
  FileCheck,
} from 'lucide-react'
import { useResume, createMockResume } from '@/lib/resume-context'

export default function ResumeClient({ initialResumes, initialActiveResume, initialProfile }: { initialResumes: Resume[]; initialActiveResume: Resume | null; initialProfile: Profile | null }) {
  const { resume, setResume, resumes, setResumes, activeResumeId, setActiveResumeId, clearAll } = useResume()
  const [activeTab, setActiveTab] = useState<'list' | 'upload' | 'details'>('list')
  const [detailTab, setDetailTab] = useState<'overview' | 'experience' | 'skills' | 'ats' | 'ai'>('overview')
  const [selectedResume, setSelectedResume] = useState<Resume | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  // Sync initial data to context on first load
  useEffect(() => {
    if (initialResumes.length > 0 && resumes.length === 0) {
      setResumes(initialResumes)
      if (initialActiveResume) {
        setResume(initialActiveResume)
        setActiveResumeId(initialActiveResume.id)
      }
    } else if (initialProfile && resumes.length === 0) {
      // Create mock resume from profile if no resumes exist
      const mockResume = createMockResume(initialProfile)
      setResumes([mockResume])
      setResume(mockResume)
      setActiveResumeId(mockResume.id)
    }
  }, [initialResumes, initialActiveResume, initialProfile, resumes.length, setResumes, setResume, setActiveResumeId])

  function handleFileUpload(file: File) {
    setUploading(true)
    setUploadProgress(0)

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + 10
      })
    }, 200)

    // Parse file (mock)
    setTimeout(() => {
      clearInterval(interval)
      setUploadProgress(100)

      const newResume: Resume = {
        id: `resume_${Date.now()}`,
        name: file.name.replace(/\.[^/.]+$/, ''),
        version: '1.0',
        file_name: file.name,
        file_size: file.size,
        file_type: file.name.endsWith('.pdf') ? 'pdf' : file.name.endsWith('.docx') ? 'docx' : 'txt',
        uploaded_at: new Date().toISOString(),
        parsed_content: mockParseResume(file),
        ats_score: mockCalculateATS(),
        ai_suggestions: mockGenerateSuggestions(),
        is_active: resumes.length === 0,
      }

      setResumes((prev: Resume[]): Resume[] => {
        const updated = [newResume, ...prev].map(r => ({ ...r, is_active: r.id === newResume.id }))
        return updated
      })
      setResume(newResume)
      setActiveResumeId(newResume.id)
      setActiveTab('details')
      setSelectedResume(newResume)
      setUploading(false)
      setUploadProgress(0)
    }, 2000)
  }

  function handleSetActive(id: string) {
    setResumes((prev: Resume[]): Resume[] => prev.map(r => ({ ...r, is_active: r.id === id })))
    const resumeToActivate = resumes.find(r => r.id === id)
    if (resumeToActivate) {
      setResume(resumeToActivate)
      setActiveResumeId(id)
    }
  }

  function handleDelete(id: string) {
    if (confirm('Delete this resume version?')) {
      setResumes((prev: Resume[]): Resume[] => prev.filter(r => r.id !== id))
      if (resume?.id === id) {
        const remaining = resumes.filter(r => r.id !== id)
        if (remaining.length > 0) {
          setResume(remaining[0])
          setActiveResumeId(remaining[0].id)
        } else {
          setResume(null)
          setActiveResumeId(null)
        }
      }
    }
  }

  function handleDownload(resume: Resume) {
    // In real app, this would download the actual file
    alert(`Download: ${resume.file_name}\n(In production, this would download the actual resume file)`)
  }

  function getATSColor(score: number) {
    if (score >= 80) return 'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400'
    if (score >= 60) return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400'
    return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400'
  }

  const activeResume = resume

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resume Management</h1>
          <p className="text-muted-foreground">Upload, manage, and optimize your resume versions</p>
        </div>
        <Button onClick={() => setActiveTab('upload')}>
          <Upload className="mr-2 h-4 w-4" />
          Upload Resume
        </Button>
      </div>

      {/* Upload Tab */}
      {activeTab === 'upload' && (
        <Card>
          <CardHeader>
            <CardTitle>Upload New Resume</CardTitle>
            <CardDescription>Supported formats: PDF, DOCX, TXT. Max size: 10MB</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={e => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                className="hidden"
                id="resume-upload"
                disabled={uploading}
              />
              <label
                htmlFor="resume-upload"
                className={cn('cursor-pointer', uploading && 'pointer-events-none opacity-50')}
              >
                <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg font-medium">Drag & drop your resume here</p>
                <p className="text-sm text-muted-foreground mt-1">or click to browse</p>
              </label>
              {uploading && (
                <div className="mt-6">
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">Processing... {uploadProgress}%</p>
                </div>
              )}
            </div>
            <Button variant="outline" onClick={() => setActiveTab('list')} className="mt-4">
              Back to List
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Resume List */}
      {activeTab === 'list' && (
        <Card>
          <CardHeader>
            <CardTitle>Resume Versions</CardTitle>
            <CardDescription>{resumes.length} version{resumes.length !== 1 ? 's' : ''} uploaded</CardDescription>
          </CardHeader>
          <CardContent>
            {resumes.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No resumes uploaded</h3>
                <p className="text-muted-foreground mb-4">Upload your first resume to get started</p>
                <Button onClick={() => setActiveTab('upload')}>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Resume
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {resumes.map((resume) => (
                  <div
                    key={resume.id}
                    className={cn(
                      'flex items-center justify-between p-4 rounded-lg border transition-colors',
                      resume.is_active ? 'border-primary/50 bg-primary/5' : 'hover:bg-muted/50'
                    )}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        <FileText className="h-6 w-6 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{resume.name}</p>
                          <p className="text-sm text-muted-foreground">
                            v{resume.version} · {resume.file_type.toUpperCase()} · {formatRelativeTime(resume.uploaded_at)}
                          </p>
                        </div>
                      </div>
                      {resume.ats_score && (
                        <Badge className={cn('gap-1', getATSColor(resume.ats_score.overall))}>
                          <FileCheck className="h-3 w-3" />
                          ATS: {resume.ats_score.overall}%
                        </Badge>
                      )}
                      {resume.is_active && (
                        <Badge variant="tier1" className="gap-1">
                          <Star className="h-3 w-3" />
                          Active
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" onClick={() => { setSelectedResume(resume); setActiveTab('details') }}>
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDownload(resume)}>
                        <Download className="h-4 w-4" />
                      </Button>
                      {!resume.is_active && (
                        <Button variant="ghost" size="icon" onClick={() => handleSetActive(resume.id)}>
                          <CheckCircle className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-500" onClick={() => handleDelete(resume.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Resume Details */}
      {activeTab === 'details' && selectedResume && (
        <Tabs value={detailTab} onValueChange={setDetailTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">
              Overview
            </TabsTrigger>
            <TabsTrigger value="experience">
              Experience
            </TabsTrigger>
            <TabsTrigger value="skills">
              Skills
            </TabsTrigger>
            <TabsTrigger value="ats">
              ATS Score
            </TabsTrigger>
            <TabsTrigger value="ai">
              AI Suggestions
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Name</p>
                    <p className="font-medium">{selectedResume.parsed_content.basics.name}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedResume.parsed_content.basics.email}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{selectedResume.parsed_content.basics.phone}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">Location</p>
                    <p className="font-medium">{selectedResume.parsed_content.basics.location}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">LinkedIn</p>
                    <p className="font-medium">{selectedResume.parsed_content.basics.linkedin || 'Not provided'}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">GitHub</p>
                    <p className="font-medium">{selectedResume.parsed_content.basics.github || 'Not provided'}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Professional Summary</p>
                  <p className="text-muted-foreground">{selectedResume.parsed_content.basics.summary}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {selectedResume.ats_score && (
                    <Badge className={cn('gap-1 text-lg px-3 py-2', getATSColor(selectedResume.ats_score.overall))}>
                      <FileCheck className="h-4 w-4" />
                      Overall ATS Score: {selectedResume.ats_score.overall}%
                    </Badge>
                  )}
                  <Badge variant="outline" className="gap-1">
                    <Download className="h-3 w-3" />
                    {selectedResume.file_name}
                  </Badge>
                  <Badge variant="outline" className="gap-1">
                    <FileText className="h-3 w-3" />
                    v{selectedResume.version}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <div className="grid gap-4 md:grid-cols-4">
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-900/30">
                    <Briefcase className="h-6 w-6 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{selectedResume.parsed_content.experience.length}</p>
                    <p className="text-sm text-muted-foreground">Positions</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="rounded-lg bg-green-100 p-3 dark:bg-green-900/30">
                    <Code className="h-6 w-6 text-green-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{selectedResume.parsed_content.skills.flatMap(s => s.skills).length}</p>
                    <p className="text-sm text-muted-foreground">Skills</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="rounded-lg bg-purple-100 p-3 dark:bg-purple-900/30">
                    <FolderKanban className="h-6 w-6 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{selectedResume.parsed_content.projects.length}</p>
                    <p className="text-sm text-muted-foreground">Projects</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="rounded-lg bg-orange-100 p-3 dark:bg-orange-900/30">
                    <Award className="h-6 w-6 text-orange-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{selectedResume.parsed_content.certifications.length}</p>
                    <p className="text-sm text-muted-foreground">Certifications</p>
                  </div>
                </CardContent>
              </Card>
            </div>
            </TabsContent>

          <TabsContent value="experience" className="space-y-4">
            {selectedResume.parsed_content.experience.map((exp, i) => (
              <Card key={exp.id}>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <CardTitle className="text-lg">{exp.title}</CardTitle>
                      <p className="text-muted-foreground">{exp.company} · {exp.location}</p>
                    </div>
                    <Badge variant={exp.current ? 'tier1' : 'outline'}>
                      {exp.current ? 'Current' : `${formatDate(exp.start_date)} - ${formatDate(exp.end_date)}`}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {exp.highlights.map((h, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                  {exp.technologies.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {exp.technologies.map(tech => (
                        <Badge key={tech} variant="secondary">{tech}</Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
            </TabsContent>

          <TabsContent value="skills" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {selectedResume.parsed_content.skills.map((cat, i) => (
                <Card key={cat.category}>
                  <CardHeader>
                    <CardTitle className="text-lg">{cat.category}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {cat.skills.map(skill => (
                        <Badge key={skill} variant="outline">{skill}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            </TabsContent>

          <TabsContent value="ats" className="space-y-6">
            {selectedResume.ats_score && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2"><FileCheck className="h-5 w-5" /> ATS Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Overall Score */}
                    <div className="text-center py-4">
                      <div className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-primary/10">
                        <span className="text-4xl font-bold text-primary">{selectedResume.ats_score.overall}%</span>
                      </div>
                      <p className="mt-2 text-muted-foreground">Overall ATS Compatibility Score</p>
                    </div>

                    {/* Section Scores */}
                    <div className="grid gap-4 md:grid-cols-5">
                      {Object.entries(selectedResume.ats_score.sections).map(([section, score]) => (
                        <div key={section} className="text-center p-4 rounded-lg border">
                          <p className="text-2xl font-bold text-primary">{score}%</p>
                          <p className="text-sm text-muted-foreground capitalize">{section}</p>
                        </div>
                      ))}
                    </div>

                    {/* Keyword Analysis */}
                    <div className="grid gap-6 md:grid-cols-2">
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-green-600"><CheckCircle className="h-5 w-5" /> Keywords Found ({selectedResume.ats_score.keyword_analysis.found.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex flex-wrap gap-2">
                            {selectedResume.ats_score.keyword_analysis.found.map(kw => (
                              <Badge key={kw} variant="tier1" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                {kw}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2 text-red-600"><AlertCircle className="h-5 w-5" /> Missing Keywords ({selectedResume.ats_score.keyword_analysis.missing.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="flex flex-wrap gap-2">
                            {selectedResume.ats_score.keyword_analysis.missing.map(kw => (
                              <Badge key={kw} variant="destructive" className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                                {kw}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Issues */}
                    {selectedResume.ats_score.issues.length > 0 && (
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2"><AlertCircle className="h-5 w-5" /> Issues to Fix</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            {selectedResume.ats_score.issues.map((issue, i) => (
                              <div key={i} className="flex items-start gap-3 p-3 rounded-lg border" style={{
                                borderColor: issue.type === 'error' ? 'hsl(var(--destructive))' :
                                  issue.type === 'warning' ? 'hsl(var(--warning))' : 'hsl(var(--border))'
                              }}>
                                <Badge variant={issue.type === 'error' ? 'destructive' : issue.type === 'warning' ? 'tier2' : 'outline'}>
                                  {issue.type}
                                </Badge>
                                <div className="flex-1">
                                  <p className="font-medium">{issue.section}</p>
                                  <p className="text-sm text-muted-foreground">{issue.message}</p>
                                  <p className="text-sm text-primary mt-1">{issue.suggestion}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
            </TabsContent>

          <TabsContent value="ai" className="space-y-4">
              {selectedResume.ai_suggestions?.map((suggestion, i) => (
              <Card key={suggestion.id} className={cn('border-l-4', suggestion.priority === 'high' && 'border-red-500', suggestion.priority === 'medium' && 'border-yellow-500', suggestion.priority === 'low' && 'border-blue-500')}>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={suggestion.type === 'keyword' ? 'tier1' : suggestion.type === 'improve' ? 'tier2' : 'outline'}>
                        {suggestion.type}
                      </Badge>
                      <Badge variant={suggestion.priority === 'high' ? 'destructive' : suggestion.priority === 'medium' ? 'tier2' : 'outline'}>
                        {suggestion.priority} priority
                      </Badge>
                    </div>
                    {suggestion.applied && <Badge variant="tier1"><CheckCircle className="h-3 w-3" /> Applied</Badge>}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{suggestion.reason}</p>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Original</p>
                      <p className="text-sm bg-muted p-2 rounded">{suggestion.original || '(new content)'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs text-muted-foreground">Suggested</p>
                      <p className="text-sm bg-green-50 dark:bg-green-900/20 p-2 rounded">{suggestion.suggested}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => alert('Applied! (Mock)')}>
                      <CheckCircle className="mr-2 h-3 w-3" />
                      Apply
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit className="mr-2 h-3 w-3" />
                      Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            </TabsContent>

        </Tabs>
      )}
    </div>
  )
}

// Mock functions for client-side parsing
function mockParseResume(file: File): Resume['parsed_content'] {
  return {
    basics: {
      name: 'Agrim Sharma',
      email: 'agrim.sharma@outlook.com',
      phone: '+91-88006-73006',
      location: 'Gurgaon, India',
      linkedin: 'linkedin.com/in/agrimsharma',
      github: 'github.com/agrimsharma',
      portfolio: '',
      summary: 'Senior Engineering Leader with 15+ years of experience in Python, AWS, Kubernetes, GenAI/RAG, and Platform Engineering. Proven track record of leading 10-20 person teams, architecting scalable microservices, and delivering ML-powered products.',
    },
    experience: [
      {
        id: 'exp_1',
        title: 'Software Engineering Manager | Python Architect & Lead',
        company: 'Capgemini - SurgeryView.ai',
        location: 'Gurgaon, India',
        start_date: '2023-09',
        end_date: 'present',
        current: true,
        highlights: [
          'Leads 10-person cross-functional team; owns backend architecture, ML inference platform, and GenAI/RAG products',
          'Architected Python microservices (FastAPI, Flask, Django) on AWS ECS/Fargate, decomposing 3 legacy monoliths — increased backend throughput 40%, reduced downtime 25%',
          'Deployed ResNet-50 + MSTCN surgical-phase model to AWS SageMaker via BentoML/Terraform — cut model processing 40min → 6min (87%)',
          'Designed production RAG pipeline (LangChain, GPT-4, Gemini, Hugging Face, FAISS) — serves 10K+ daily queries at sub-2s P99 latency',
        ],
        technologies: ['Python', 'FastAPI', 'AWS', 'SageMaker', 'Terraform', 'Docker', 'LangChain', 'GenAI', 'RAG'],
      },
    ],
    education: [
      {
        id: 'edu_1',
        degree: 'B.E. Computer Science and Engineering',
        school: 'PDM College of Engineering',
        location: 'Bahadurgarh, Haryana, India',
        graduation_date: '2010-03',
        relevant_coursework: ['Data Structures', 'Algorithms', 'Database Systems', 'Operating Systems', 'Computer Networks', 'Software Engineering'],
      },
    ],
    skills: [
      { category: 'Languages', skills: ['Python', 'SQL', 'Bash/Shell', 'JavaScript/TypeScript', 'Go'] },
      { category: 'Frameworks', skills: ['Django/DRF', 'Flask', 'FastAPI', 'Celery', 'SQLAlchemy', 'Pydantic', 'LangChain'] },
      { category: 'Cloud & AWS', skills: ['ECS/Fargate', 'Lambda', 'SageMaker', 'S3', 'API Gateway', 'IAM', 'CloudWatch'] },
      { category: 'Infrastructure', skills: ['Terraform', 'Docker', 'Kubernetes (EKS)', 'Linux', 'GitHub Actions', 'Jenkins'] },
      { category: 'Data & Messaging', skills: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Apache Kafka'] },
      { category: 'GenAI/MLOps', skills: ['RAG Pipelines', 'LangChain', 'MCP', 'Multi-Agent LLM Orchestration', 'FAISS', 'ChromaDB'] },
      { category: 'Architecture', skills: ['System Design', 'Microservices', 'Event-Driven Architecture', 'Platform Engineering'] },
      { category: 'Leadership', skills: ['Team Management (10-20)', 'Hiring/Interviewing', 'Mentoring/Coaching', 'Technical Strategy'] },
    ],
    projects: [
      {
        id: 'proj_1',
        name: 'SurgeryView.ai — Surgical Video Intelligence Platform',
        description: 'End-to-end surgical video processing and ML inference platform',
        technologies: ['Python', 'PyTorch', 'ResNet-50', 'MSTCN', 'FFmpeg', 'AWS SageMaker'],
        highlights: ['Reduced inference 40min→6min via BentoML optimization'],
      },
    ],
    certifications: [
      { id: 'cert_1', name: 'AWS Partner: Generative AI Essentials', issuer: 'AWS', year: 2024 },
      { id: 'cert_2', name: 'AWS Certified: Serverless Applications', issuer: 'AWS', year: 2024 },
    ],
  }
}

function mockCalculateATS(): Resume['ats_score'] {
  return {
    overall: 82,
    sections: {
      format: 90,
      keywords: 75,
      structure: 85,
      readability: 88,
      contact: 70,
    },
    keyword_analysis: {
      found: ['Python', 'AWS', 'Kubernetes', 'Microservices', 'System Design', 'Leadership', 'GenAI', 'RAG', 'LangChain', 'Terraform', 'Docker', 'CI/CD', 'PostgreSQL', 'Kafka'],
      missing: ['React', 'TypeScript', 'GraphQL', 'gRPC', 'Helm', 'Istio', 'Prometheus', 'Grafana'],
      density: 12.5,
    },
    issues: [
      { type: 'warning', section: 'Contact', message: 'LinkedIn profile missing', suggestion: 'Add LinkedIn URL to increase visibility' },
      { type: 'info', section: 'Skills', message: 'Consider adding more frontend skills for full-stack roles', suggestion: 'Add React, TypeScript, GraphQL if targeting full-stack positions' },
    ],
  }
}

function mockGenerateSuggestions(): Resume['ai_suggestions'] {
  return [
    {
      id: 'ai_1',
      type: 'improve',
      section: 'Summary',
      original: 'Senior Engineering Leader with 15+ years of experience...',
      suggested: 'Senior Engineering Leader with 15+ years building scalable Python/AWS platforms and GenAI products. Led 20+ person teams, architected microservices handling 10K+ req/s, deployed ML models at scale (SageMaker, BentoML). Expert in RAG pipelines, LLM orchestration (LangChain, MCP), and platform engineering.',
      reason: 'More specific metrics and keywords for ATS matching',
      priority: 'high',
      applied: false,
    },
    {
      id: 'ai_2',
      type: 'keyword',
      section: 'Experience',
      original: 'Architected Python microservices on AWS ECS/Fargate',
      suggested: 'Architected Python microservices (FastAPI, Flask) on AWS ECS/Fargate with Terraform IaC, implementing CI/CD pipelines (GitHub Actions) and observability (Datadog, CloudWatch)',
      reason: 'Add missing keywords: Terraform, CI/CD, GitHub Actions, Datadog, observability',
      priority: 'high',
      applied: false,
    },
    {
      id: 'ai_3',
      type: 'add',
      section: 'Skills',
      original: '',
      suggested: 'Add: GraphQL, gRPC, Helm, Istio, Prometheus, Grafana, ArgoCD, GitOps, Feature Flags, Chaos Engineering',
      reason: 'Platform Engineering roles require these infrastructure skills',
      priority: 'medium',
      applied: false,
    },
  ]
}
