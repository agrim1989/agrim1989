'use client'

import { useState, useMemo } from 'react'
import { MatchedJobs, Job } from '@/types'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn, getTierColor, getTierLabel, formatRelativeTime } from '@/lib/utils'
import Link from 'next/link'
import { Search, Filter, ChevronDown, ExternalLink, Sparkles, Briefcase } from 'lucide-react'

interface JobsClientProps {
  initialJobs: MatchedJobs | null
}

export default function JobsClient({ initialJobs }: JobsClientProps) {
  const [search, setSearch] = useState('')
  const [tierFilter, setTierFilter] = useState<string>('all')
  const [sourceFilter, setSourceFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'score' | 'posted' | 'company'>('score')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  // Get all jobs from all tiers
  const allJobs = useMemo(() => {
    if (!initialJobs) return []
    return [
      ...initialJobs.tiers.tier1.map(j => ({ ...j, tier: 1 })),
      ...initialJobs.tiers.tier2.map(j => ({ ...j, tier: 2 })),
      ...initialJobs.tiers.tier3.map(j => ({ ...j, tier: 3 })),
      ...initialJobs.tiers.tier4.map(j => ({ ...j, tier: 4 })),
    ]
  }, [initialJobs])

  // Get unique sources
  const sources = useMemo(() => {
    const srcs = new Set(allJobs.map(j => j.source))
    return Array.from(srcs).sort()
  }, [allJobs])

  // Filter and sort jobs
  const filteredJobs = useMemo(() => {
    return allJobs
      .filter(job => {
        if (search) {
          const query = search.toLowerCase()
          return (
            job.title.toLowerCase().includes(query) ||
            job.company.toLowerCase().includes(query) ||
            job.location.toLowerCase().includes(query) ||
            job.skills?.some(s => s.toLowerCase().includes(query))
          )
        }
        return true
      })
      .filter(job => {
        if (tierFilter !== 'all') return job.tier === parseInt(tierFilter)
        return true
      })
      .filter(job => {
        if (sourceFilter !== 'all') return job.source === sourceFilter
        return true
      })
      .sort((a, b) => {
        let aVal: any, bVal: any
        switch (sortBy) {
          case 'score':
            aVal = a.score
            bVal = b.score
            break
          case 'posted':
            aVal = new Date(a.posted).getTime()
            bVal = new Date(b.posted).getTime()
            break
          case 'company':
            aVal = a.company.toLowerCase()
            bVal = b.company.toLowerCase()
            break
        }
        if (sortOrder === 'asc') return aVal > bVal ? 1 : -1
        return aVal < bVal ? 1 : -1
      })
  }, [allJobs, search, tierFilter, sourceFilter, sortBy, sortOrder])

  const tierCounts = useMemo(() => {
    return {
      1: allJobs.filter(j => j.tier === 1).length,
      2: allJobs.filter(j => j.tier === 2).length,
      3: allJobs.filter(j => j.tier === 3).length,
      4: allJobs.filter(j => j.tier === 4).length,
    }
  }, [allJobs])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Job Matches</h1>
          <p className="text-muted-foreground">
            {allJobs.length} jobs found across {sources.length} sources
          </p>
        </div>
      </div>

      {/* Tier Summary */}
      <div className="flex flex-wrap gap-2">
        {[
          { tier: 1, label: 'Tier 1: Strong Match' },
          { tier: 2, label: 'Tier 2: Good Match' },
          { tier: 3, label: 'Tier 3: Stretch' },
          { tier: 4, label: 'Tier 4: Poor Match' },
        ].map(t => (
          <Badge
            key={t.tier}
            variant={t.tier <= 3 ? `tier${t.tier}` as any : 'outline'}
            className={cn('cursor-pointer transition-all', tierFilter === t.tier.toString() ? 'ring-2 ring-offset-2' : '')}
            onClick={() => setTierFilter(tierFilter === t.tier.toString() ? 'all' : t.tier.toString())}
          >
            {t.label} ({tierCounts[t.tier as keyof typeof tierCounts]})
          </Badge>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search jobs, companies, skills..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Select value={sourceFilter} onValueChange={setSourceFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All Sources" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            {sources.map(source => (
              <SelectItem key={source} value={source}>
                {source}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={(v) => setSortBy(v as 'score' | 'posted' | 'company')}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="score">Match Score</SelectItem>
            <SelectItem value="posted">Date Posted</SelectItem>
            <SelectItem value="company">Company</SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          aria-label={sortOrder === 'asc' ? 'Sort descending' : 'Sort ascending'}
        >
          <ChevronDown className={cn('h-4 w-4 transition-transform', sortOrder === 'desc' && 'rotate-180')} />
        </Button>
      </div>

      {/* Jobs Table */}
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tier</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Company</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Salary</TableHead>
              <TableHead>Score</TableHead>
              <TableHead>Posted</TableHead>
              <TableHead>Source</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredJobs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} className="text-center py-12">
                  <div className="space-y-4">
                    <Briefcase className="h-12 w-12 mx-auto text-muted-foreground" />
                    <div>
                      <h3 className="text-lg font-medium mb-2">
                        {search || tierFilter !== 'all' || sourceFilter !== 'all'
                          ? 'No jobs match your filters'
                          : 'No jobs found'}
                      </h3>
                      <p className="text-muted-foreground mb-4">
                        {search || tierFilter !== 'all' || sourceFilter !== 'all'
                          ? 'Try adjusting your filters or search terms'
                          : 'Complete the job search workflow to discover matching opportunities'}
                      </p>
                      {!search && tierFilter === 'all' && sourceFilter === 'all' && (
                        <Link href="/workflow">
                          <Button size="lg">
                            <Sparkles className="mr-2 h-4 w-4" />
                            Start Job Search Workflow
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredJobs.map(job => (
                <TableRow key={job.id} className="cursor-pointer hover:bg-muted/50">
                  <TableCell>
                    <Badge variant={job.tier <= 3 ? `tier${job.tier}` as any : 'outline'}>
                      {getTierLabel(job.tier).split(':')[0]}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{job.title}</TableCell>
                  <TableCell>{job.company}</TableCell>
                  <TableCell>{job.location}</TableCell>
                  <TableCell>{job.type}</TableCell>
                  <TableCell>
                    {job.salary_min && job.salary_max && (
                      <span className="text-sm">
                        ${(job.salary_min / 1000).toFixed(0)}k - ${(job.salary_max / 1000).toFixed(0)}k
                      </span>
                    )}
                    {job.salary_min && !job.salary_max && (
                      <span className="text-sm">${(job.salary_min / 1000).toFixed(0)}k+</span>
                    )}
                    {!job.salary_min && <span className="text-muted-foreground">Not specified</span>}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div
                        className={cn('h-2 w-16 rounded-full bg-muted', job.tier <= 3 ? `tier${job.tier}` : 'bg-muted')}
                        style={{ width: `${job.score}%` }}
                      />
                      <span className="text-sm font-medium">{job.score}%</span>
                    </div>
                  </TableCell>
                  <TableCell>{formatRelativeTime(job.posted)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{job.source}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" asChild>
                      <a href={job.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Info */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Showing {filteredJobs.length} of {allJobs.length} jobs</span>
        <span>Sorted by {sortBy} ({sortOrder})</span>
      </div>
    </div>
  )
}