'use client'

import { useState, useEffect } from 'react'
import {
  FileCheck,
  AlertCircle,
  CheckCircle,
  Target,
  Brain,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { Resume, ATSScore, AISuggestion } from '@/types'
import { mockCalculateATS, mockGenerateSuggestions } from '@/lib/mock-data'

interface ATSScoreDisplayProps {
  resume: Resume | null
  atsScore: ATSScore | null
  aiSuggestions: AISuggestion[]
  onComplete: (score: ATSScore, suggestions: AISuggestion[]) => void
  onProgress?: (progress: number) => void
  onNext?: () => void
}

export function ATSScoreDisplay({ resume, atsScore, aiSuggestions, onComplete, onProgress, onNext }: ATSScoreDisplayProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'details' | 'keywords' | 'issues'>('overview')
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState(0)

  // Auto-analyze when resume is provided but no score yet
  useEffect(() => {
    if (resume && !atsScore && !analyzing) {
      setAnalyzing(true)
      setAnalysisProgress(0)
      onProgress?.(0)

      // Animate progress
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => {
          const next = prev >= 90 ? 90 : prev + Math.random() * 15
          onProgress?.(next)
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return next
        })
      }, 150)

      const timer = setTimeout(() => {
        clearInterval(progressInterval)
        const score = mockCalculateATS(resume.parsed_content)
        const suggestions = mockGenerateSuggestions(resume.parsed_content)
        onComplete(score, suggestions)
        setAnalyzing(false)
        setAnalysisProgress(100)
        onProgress?.(100)
      }, 1500)

      return () => {
        clearTimeout(timer)
        clearInterval(progressInterval)
      }
    }
  }, [resume, atsScore, analyzing, onComplete, onProgress, mockCalculateATS, mockGenerateSuggestions])

  if (analyzing) {
    return (
      <Card className="w-full">
        <CardContent className="py-12 text-center">
          <div className="space-y-4">
            <Brain className="w-16 h-16 mx-auto text-primary animate-pulse" />
            <h3 className="text-xl font-semibold">Analyzing Resume for ATS Compatibility</h3>
            <p className="text-muted-foreground">Checking format, keywords, structure, and readability...</p>
            <Progress value={analysisProgress} className="max-w-md mx-auto h-3" />
            <p className="text-sm text-muted-foreground">
              {analysisProgress < 100
                ? `${Math.round(analysisProgress)}% complete...`
                : 'Analysis complete!'}
            </p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!atsScore || !resume) {
    return (
      <Card className="w-full">
        <CardContent className="py-12 text-center">
          <FileCheck className="w-16 h-16 mx-auto text-muted-foreground/50" />
          <h3 className="text-xl font-semibold mt-4">No Resume Analyzed</h3>
          <p className="text-muted-foreground">Upload a resume first to see ATS analysis</p>
        </CardContent>
      </Card>
    )
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 dark:text-green-400'
    if (score >= 60) return 'text-yellow-600 dark:text-yellow-400'
    return 'text-red-600 dark:text-red-400'
  }

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-100 dark:bg-green-900/30'
    if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-900/30'
    return 'bg-red-100 dark:bg-red-900/30'
  }

  return (
    <div className="space-y-6">
      {/* Overall Score Card */}
      <Card className="relative overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className={cn('w-24 h-24 rounded-2xl flex items-center justify-center', getScoreBg(atsScore.overall))}>
                <span className={cn('text-4xl font-bold', getScoreColor(atsScore.overall))}>
                  {atsScore.overall}%
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Target className="w-5 h-5 text-primary" />
                  <h3 className="text-xl font-semibold">ATS Compatibility Score</h3>
                  <Badge variant={atsScore.overall >= 80 ? 'default' : atsScore.overall >= 60 ? 'secondary' : 'destructive'}>
                    {atsScore.overall >= 80 ? 'Excellent' : atsScore.overall >= 60 ? 'Good' : 'Needs Improvement'}
                  </Badge>
                </div>
                <p className="text-muted-foreground">
                  Your resume scores <strong>{atsScore.overall}%</strong> for ATS compatibility.
                  {atsScore.overall >= 80
                    ? ' Great job! Your resume should pass most ATS filters.'
                    : atsScore.overall >= 60
                    ? ' Consider the suggestions below to improve your score.'
                    : ' Significant improvements needed to pass ATS filters.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Button
                onClick={() => {
                  const score = mockCalculateATS(resume!.parsed_content)
                  const suggestions = mockGenerateSuggestions(resume!.parsed_content)
                  onComplete(score, suggestions)
                }}
                className="gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Re-analyze
              </Button>
              <Button
                variant="outline"
                className="gap-2"
                onClick={onNext}
              >
                <ArrowRight className="w-4 h-4" />
                Continue to AI Enhancement
              </Button>
            </div>
          </div>

          {/* Section Scores */}
          <div className="mt-6 grid gap-4 md:grid-cols-5">
            {Object.entries(atsScore.sections).map(([section, score]) => (
              <div key={section} className="text-center p-4 rounded-lg bg-muted/50">
                <div className="relative w-20 h-20 mx-auto mb-2">
                  <svg className="w-20 h-20 transform -rotate-90">
                    <circle
                      cx="100"
                      cy="100"
                      r="90"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="8"
                      className="text-muted"
                      strokeDasharray={565.48}
                      strokeDashoffset={565.48 - (565.48 * score) / 100}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                    />
                  </svg>
                  <span className={cn('absolute inset-0 flex items-center justify-center text-2xl font-bold', getScoreColor(score))}>
                    {score}%
                  </span>
                </div>
                <p className="text-xs font-medium capitalize">{section}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detail Tabs */}
      <Card>
        <CardHeader>
          <div className="flex flex-col space-y-4">
            <div className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground grid w-full grid-cols-4">
              <Button
                variant={activeTab === 'overview' ? 'default' : 'ghost'}
                className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                onClick={() => setActiveTab('overview')}
              >
                <Target className="w-4 h-4 mr-2" />
                Overview
              </Button>
              <Button
                variant={activeTab === 'keywords' ? 'default' : 'ghost'}
                className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                onClick={() => setActiveTab('keywords')}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Keywords
              </Button>
              <Button
                variant={activeTab === 'issues' ? 'default' : 'ghost'}
                className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                onClick={() => setActiveTab('issues')}
              >
                <AlertCircle className="w-4 h-4 mr-2" />
                Issues
              </Button>
              <Button
                variant={activeTab === 'details' ? 'default' : 'ghost'}
                className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"
                onClick={() => setActiveTab('details')}
              >
                <FileCheck className="w-4 h-4 mr-2" />
                Details
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6 pt-4">
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  icon={<Target className="w-5 h-5" />}
                  label="Overall Score"
                  value={`${atsScore.overall}%`}
                  trend={atsScore.overall >= 80 ? 'up' : 'down'}
                  trendValue={`${Math.max(0, atsScore.overall - 60)}% above threshold`}
                />
                <StatCard
                  icon={<FileCheck className="w-5 h-5" />}
                  label="Keywords Found"
                  value={atsScore.keyword_analysis.found.length}
                  trend="up"
                  trendValue={`${atsScore.keyword_analysis.density}% density`}
                />
                <StatCard
                  icon={<AlertCircle className="w-5 h-5" />}
                  label="Missing Keywords"
                  value={atsScore.keyword_analysis.missing.length}
                  trend="down"
                  trendValue="Add to improve score"
                />
                <StatCard
                  icon={<CheckCircle className="w-5 h-5" />}
                  label="Issues to Fix"
                  value={atsScore.issues.length}
                  trend={atsScore.issues.length === 0 ? 'up' : 'down'}
                  trendValue={atsScore.issues.length === 0 ? 'All clear!' : 'Review below'}
                />
              </div>

              {/* Quick Actions */}
              <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                <h4 className="font-medium flex items-center gap-2 mb-3">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Quick Actions to Improve Score
                </h4>
                <div className="grid gap-3 md:grid-cols-2">
                  {atsScore.issues.slice(0, 4).map((issue, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      className="justify-start gap-2 h-auto py-3 text-left"
                      onClick={() => setActiveTab('issues')}
                    >
                      <AlertCircle className={cn('w-4 h-4 flex-shrink-0', issue.type === 'error' && 'text-destructive', issue.type === 'warning' && 'text-yellow-600', issue.type === 'info' && 'text-blue-600')} />
                      <span className="text-sm">{issue.message}</span>
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Keywords Tab */}
          {activeTab === 'keywords' && (
            <div className="space-y-6 pt-4">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h4 className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-3">
                    <CheckCircle className="w-5 h-5" />
                    Keywords Found ({atsScore.keyword_analysis.found.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {atsScore.keyword_analysis.found.map((kw) => (
                      <Badge key={kw} variant="default" className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                        {kw}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="flex items-center gap-2 text-red-600 dark:text-red-400 mb-3">
                    <AlertCircle className="w-5 h-5" />
                    Missing Keywords ({atsScore.keyword_analysis.missing.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {atsScore.keyword_analysis.missing.map((kw) => (
                      <Badge key={kw} variant="outline" className="border-dashed">
                        + {kw}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mt-3">
                    Add these keywords to your skills and experience sections to improve ATS matching.
                  </p>
                </div>
              </div>

              {/* Keyword Density */}
              <div className="p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium">Keyword Density</span>
                  <span className="text-sm text-muted-foreground">{atsScore.keyword_analysis.density}%</span>
                </div>
                <Progress value={Math.min(atsScore.keyword_analysis.density * 5, 100)} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">
                  Target: 10-15% for optimal ATS parsing without keyword stuffing
                </p>
              </div>
            </div>
          )}

          {/* Issues Tab */}
          {activeTab === 'issues' && (
            <div className="space-y-4 pt-4">
              {atsScore.issues.length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle className="w-16 h-16 mx-auto text-green-500" />
                  <h4 className="text-lg font-medium mt-3">No Issues Found!</h4>
                  <p className="text-muted-foreground">Your resume passes all ATS checks.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {atsScore.issues.map((issue, i) => (
                    <Card key={i} className={cn('border-l-4', issue.type === 'error' && 'border-destructive', issue.type === 'warning' && 'border-yellow-500', issue.type === 'info' && 'border-blue-500')}>
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Badge
                            variant={issue.type === 'error' ? 'destructive' : issue.type === 'warning' ? 'secondary' : 'outline'}
                            className="flex-shrink-0 mt-0.5"
                          >
                            {issue.type.charAt(0).toUpperCase() + issue.type.slice(1)}
                          </Badge>
                          <div className="flex-1">
                            <p className="font-medium">{issue.section}</p>
                            <p className="text-sm text-muted-foreground mt-1">{issue.message}</p>
                            <p className="text-sm text-primary mt-2 flex items-center gap-1">
                              <ArrowRight className="w-3 h-3" />
                              {issue.suggestion}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="space-y-6 pt-4">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <h4 className="font-medium flex items-center gap-2">
                    <FileCheck className="w-5 h-5" />
                    Section Scores
                  </h4>
                  <div className="space-y-3">
                    {Object.entries(atsScore.sections).map(([section, score]) => (
                      <div key={section} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center">
                            <Target className="w-4 h-4 text-muted-foreground" />
                          </div>
                          <span className="capitalize">{section}</span>
                        </div>
                        <div className="flex items-center gap-3 w-48">
                          <Progress value={score} className="flex-1 h-2" />
                          <span className={cn('font-mono font-medium', getScoreColor(score))}>{score}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium flex items-center gap-2">
                    <Brain className="w-5 h-5" />
                    AI Suggestions Preview
                  </h4>
                  <div className="space-y-3">
                    {aiSuggestions.slice(0, 3).map((suggestion) => (
                      <Card key={suggestion.id} className={cn('border-l-4', suggestion.priority === 'high' ? 'border-destructive' : suggestion.priority === 'medium' ? 'border-yellow-500' : 'border-blue-500')}>
                        <CardContent className="p-3">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-sm">{suggestion.section}</span>
                            <Badge variant={suggestion.priority === 'high' ? 'destructive' : suggestion.priority === 'medium' ? 'secondary' : 'outline'}>
                              {suggestion.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{suggestion.reason}</p>
                        </CardContent>
                      </Card>
                    ))}
                    {aiSuggestions.length > 3 && (
                      <Button variant="ghost" className="w-full justify-start" onClick={() => setActiveTab('overview')}>
                        View all {aiSuggestions.length} suggestions →
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Next Step CTA */}
      <div className="flex justify-end">
        <Button size="lg" className="gap-2" onClick={onNext}>
          Continue to AI Enhancement
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
  trend,
  trendValue,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  trend: 'up' | 'down'
  trendValue: string
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
        <span className={cn('text-xs font-medium', trend === 'up' ? 'text-green-600' : 'text-red-600')}>
          {trend === 'up' ? '↑' : '↓'} {trendValue}
        </span>
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </Card>
  )
}