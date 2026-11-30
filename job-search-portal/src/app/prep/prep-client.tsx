'use client'

import Link from 'next/link'
import { useState } from 'react'
import { InterviewPrep } from '@/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { cn, formatRelativeTime } from '@/lib/utils'
import {
  Building2,
  Code,
  Layers,
  Users,
  HelpCircle,
  BookOpen,
  Zap,
  Target,
  CheckCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react'

interface PrepClientProps {
  initialPrep: InterviewPrep | null
  companies: string[]
}

export default function PrepClient({ initialPrep, companies }: PrepClientProps) {
  const [selectedCompany, setSelectedCompany] = useState<string | null>(
    initialPrep?.company || companies[0] || null
  )
  const [activeTab, setActiveTab] = useState('focus')
  const prep = selectedCompany ? companies.includes(selectedCompany) ? initialPrep : null : null

if (!prep) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Interview Preparation</h1>
          <p className="text-muted-foreground">No interview prep data available yet.</p>
        </div>
        <Card>
          <CardContent className="py-12 text-center">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No prep packs generated</h3>
            <p className="text-muted-foreground mb-4">
              Complete the job search workflow to get personalized interview preparation materials.
            </p>
            <div className="flex gap-3 justify-center">
              <Link href="/workflow">
                <Button size="lg">
                  <Sparkles className="mr-2 h-4 w-4" />
                  Start Job Search Workflow
                </Button>
              </Link>
              <Link href="/applications">
                <Button variant="outline" size="lg">
                  View Applications
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Interview Preparation</h1>
          <p className="text-muted-foreground">
            {prep.company} · {prep.role} · {prep.interview_type}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedCompany || ''}
            onChange={e => setSelectedCompany(e.target.value || null)}
            className="rounded-md border bg-background px-3 py-2 text-sm"
          >
            <option value="">Select Company</option>
            {companies.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Company Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">{prep.company}</h2>
              <p className="text-muted-foreground">{prep.role} · {prep.interview_type}</p>
              <p className="text-sm text-muted-foreground mt-1">
                Interview: {formatRelativeTime(prep.date)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline"><Building2 className="mr-1 h-3 w-3" /> {prep.company_intelligence.mission}</Badge>
              {prep.company_intelligence.tech_stack.slice(0, 5).map(tech => (
                <Badge key={tech} variant="secondary">{tech}</Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs className="space-y-4" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="focus">
            Focus Areas
          </TabsTrigger>
          <TabsTrigger value="coding">
            Coding
          </TabsTrigger>
          <TabsTrigger value="system">
            System Design
          </TabsTrigger>
          <TabsTrigger value="behavioral">
            Behavioral
          </TabsTrigger>
          <TabsTrigger value="questions">
            Questions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="focus" className="space-y-4">
            {prep.focus_areas.map((area, i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      {area.probability === 'high' && <Zap className="h-4 w-4 text-yellow-500" />}
                      {area.probability === 'medium' && <Target className="h-4 w-4 text-blue-500" />}
                      {area.probability === 'low' && <HelpCircle className="h-4 w-4 text-muted-foreground" />}
                      {area.category}
                    </CardTitle>
                    <Badge variant={area.probability === 'high' ? 'tier1' : area.probability === 'medium' ? 'tier2' : 'outline'}>
                      {area.probability}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-1">
                    {area.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

        <TabsContent value="coding" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Code className="h-5 w-5" /> Coding Patterns</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {prep.coding_prep.patterns.map((pattern, i) => (
                  <div key={i} className="p-4 rounded-lg border">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{pattern.pattern}</h4>
                      <Badge variant="outline">{pattern.problems.length} problems</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{pattern.context}</p>
                    <div className="flex flex-wrap gap-1">
                      {pattern.problems.map(p => (
                        <Badge key={p} variant="secondary" className="text-xs">{p}</Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {prep.coding_prep.company_themes.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Target className="h-5 w-5" /> Company-Specific Themes</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {prep.coding_prep.company_themes.map(theme => (
                    <Badge key={theme} variant="outline">{theme}</Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Layers className="h-5 w-5" /> Likely Problems</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {prep.system_design.likely_problems.map((prob, i) => (
                  <Card key={i} className="border-l-4 border-primary">
                    <CardHeader className="pb-2">
                      <CardTitle>{prob.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <h5 className="font-medium text-sm mb-1">Requirements</h5>
                        <ul className="space-y-1 text-sm">
                          {prob.requirements.map((r, j) => (
                            <li key={j} className="flex items-start gap-2">
                              <CheckCircle className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h5 className="font-medium text-sm mb-1">Deep Dive Areas</h5>
                        <ul className="space-y-1 text-sm">
                          {prob.deep_dive.map((d, j) => (
                            <li key={j} className="flex items-start gap-2">
                              <Zap className="h-4 w-4 text-yellow-500 shrink-0 mt-0.5" />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Framework (RESHA)</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-2">
                {prep.system_design.framework.map((step, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-medium">
                      {i + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="behavioral" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> Value Mapping</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {prep.behavioral.value_mapping.map((vm, i) => (
                  <Card key={i} className="bg-muted/30">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg">{vm.value}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm mb-2"><strong>Story:</strong> {vm.story}</p>
                      <p className="text-sm text-muted-foreground"><strong>Metrics:</strong> {vm.metrics}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Core STAR Stories</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="space-y-3">
                {prep.behavioral.core_stories.map((story, i) => (
                  <li key={i} className="flex items-start gap-3 p-3 rounded-lg border">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-medium">
                      {i + 1}
                    </span>
                    <span className="text-sm">{story}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="questions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><HelpCircle className="h-5 w-5" /> Questions to Ask</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {prep.questions_to_ask.map((q, i) => (
                  <div key={i} className="p-4 rounded-lg border">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="secondary">{q.audience}</Badge>
                    </div>
                    <p>{q.question}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

      {/* Cheat Sheet */}
      {prep.cheat_sheet.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5" /> Quick Reference</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {prep.cheat_sheet.map((item, i) => (
                <div key={i} className="p-3 rounded-lg bg-muted/30">
                  <p className="text-xs text-muted-foreground">{item.key}</p>
                  <p className="font-mono text-sm">{item.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}