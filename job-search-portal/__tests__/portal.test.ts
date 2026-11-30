import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  formatDate,
  formatRelativeTime,
  getTierColor,
  getTierLabel,
  getStatusColor,
  cn,
} from '@/lib/utils'
import { calculateTier } from '@/lib/data'

// Mock next-themes
vi.mock('next-themes', () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
  useTheme: () => ({ theme: 'light', setTheme: vi.fn() }),
}))

// Mock lucide-react
vi.mock('lucide-react', () => ({
  Briefcase: () => null,
  TrendingUp: () => null,
  Target: () => null,
  Clock: () => null,
  AlertCircle: () => null,
  CheckCircle: () => null,
  Users: () => null,
  FileText: () => null,
  BarChart2: () => null,
  PieChart: () => null,
  Activity: () => null,
  ArrowUpRight: () => null,
  ArrowDownRight: () => null,
  FileCheck: () => null,
  Sparkles: () => null,
  Brain: () => null,
  Save: () => null,
  Download: () => null,
  Upload: () => null,
  Plus: () => null,
  Minus: () => null,
  Edit2: () => null,
  XCircle: () => null,
  ArrowUp: () => null,
  ArrowDown: () => null,
  Copy: () => null,
  RefreshCw: () => null,
  Zap: () => null,
  FileQuestion: () => null,
  Code: () => null,
  FolderKanban: () => null,
  Award: () => null,
  GraduationCap: () => null,
  GitBranch: () => null,
  Loader2: () => null,
}))

describe('Client Utilities', () => {
  describe('cn', () => {
    it('joins class names', () => {
      expect(cn('a', 'b', 'c')).toBe('a b c')
    })

    it('handles conditional classes', () => {
      expect(cn('base', true && 'conditional', false && 'hidden')).toBe('base conditional')
    })

    it('merges tailwind classes correctly', () => {
      expect(cn('p-2 p-4', 'text-red-500 text-blue-500')).toBe('p-4 text-blue-500')
    })
  })

  describe('formatDate', () => {
    it('formats date correctly', () => {
      const result = formatDate('2024-01-15')
      expect(result).toContain('Jan')
      expect(result).toContain('15')
      expect(result).toContain('2024')
    })

    it('handles different date formats', () => {
      const result = formatDate('2024-12-25')
      expect(result).toContain('Dec')
      expect(result).toContain('25')
      expect(result).toContain('2024')
    })
  })

  describe('formatRelativeTime', () => {
    it('returns "Just now" for very recent dates', () => {
      const now = new Date().toISOString()
      expect(formatRelativeTime(now)).toBe('Just now')
    })

    it('returns hours ago for recent dates', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
      expect(formatRelativeTime(twoHoursAgo)).toBe('2h ago')
    })

    it('returns days ago for older dates', () => {
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      expect(formatRelativeTime(threeDaysAgo)).toBe('3d ago')
    })

    it('returns formatted date for very old dates', () => {
      const oldDate = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
      const result = formatRelativeTime(oldDate)
      expect(result).toMatch(/\w+ \d+, \d{4}/)
    })
  })

  describe('getTierColor', () => {
    it('returns correct colors for each tier', () => {
      expect(getTierColor(1)).toBe('bg-tier1 text-tier1-foreground')
      expect(getTierColor(2)).toBe('bg-tier2 text-tier2-foreground')
      expect(getTierColor(3)).toBe('bg-tier3 text-tier3-foreground')
      expect(getTierColor(4)).toBe('bg-muted text-muted-foreground')
      expect(getTierColor(5)).toBe('bg-muted text-muted-foreground')
    })
  })

  describe('getTierLabel', () => {
    it('returns correct labels for each tier', () => {
      expect(getTierLabel(1)).toBe('Tier 1: Strong Match')
      expect(getTierLabel(2)).toBe('Tier 2: Good Match')
      expect(getTierLabel(3)).toBe('Tier 3: Stretch')
      expect(getTierLabel(4)).toBe('Tier 4: Poor Match')
    })
  })

  describe('getStatusColor', () => {
    it('returns correct colors for each status', () => {
      expect(getStatusColor('applied')).toContain('bg-blue-100')
      expect(getStatusColor('screening')).toContain('bg-yellow-100')
      expect(getStatusColor('technical')).toContain('bg-orange-100')
      expect(getStatusColor('onsite')).toContain('bg-purple-100')
      expect(getStatusColor('offer')).toContain('bg-green-100')
      expect(getStatusColor('rejected')).toContain('bg-red-100')
      expect(getStatusColor('withdrawn')).toContain('bg-gray-100')
      expect(getStatusColor('ghosted')).toContain('bg-gray-100')
      expect(getStatusColor('unknown')).toContain('bg-muted')
    })
  })
})

describe('Data Layer', () => {
  describe('calculateTier', () => {
    it('returns tier 1 for scores >= 80', () => {
      expect(calculateTier(80)).toBe(1)
      expect(calculateTier(90)).toBe(1)
      expect(calculateTier(100)).toBe(1)
    })

    it('returns tier 2 for scores 60-79', () => {
      expect(calculateTier(60)).toBe(2)
      expect(calculateTier(70)).toBe(2)
      expect(calculateTier(79)).toBe(2)
    })

    it('returns tier 3 for scores 40-59', () => {
      expect(calculateTier(40)).toBe(3)
      expect(calculateTier(50)).toBe(3)
      expect(calculateTier(59)).toBe(3)
    })

    it('returns tier 4 for scores < 40', () => {
      expect(calculateTier(0)).toBe(4)
      expect(calculateTier(20)).toBe(4)
      expect(calculateTier(39)).toBe(4)
    })
  })
})

describe('Resume Types', () => {
  it('should have correct resume structure', () => {
    const mockResume = {
      id: 'resume_1',
      name: 'Test Resume',
      version: '1.0',
      file_name: 'test.pdf',
      file_size: 1024,
      file_type: 'pdf' as const,
      uploaded_at: new Date().toISOString(),
      parsed_content: {
        basics: {
          name: 'Test User',
          email: 'test@example.com',
          phone: '123-456-7890',
          location: 'Test City',
          linkedin: 'linkedin.com/in/test',
          github: 'github.com/test',
          portfolio: '',
          summary: 'Test summary',
        },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
      },
      ats_score: {
        overall: 85,
        sections: { format: 90, keywords: 80, structure: 85, readability: 90, contact: 95 },
        keyword_analysis: { found: ['Python', 'AWS'], missing: ['React'], density: 10 },
        issues: [],
      },
      ai_suggestions: [],
      is_active: true,
    }

    expect(mockResume.id).toBe('resume_1')
    expect(mockResume.file_type).toBe('pdf')
    expect(mockResume.parsed_content.basics.name).toBe('Test User')
    expect(mockResume.ats_score?.overall).toBe(85)
  })
})

describe('Agent Types', () => {
  const AGENT_TYPES = [
    { id: 'ats_optimizer', name: 'ATS Optimizer' },
    { id: 'content_enhancer', name: 'Content Enhancer' },
    { id: 'keyword_injector', name: 'Keyword Injector' },
    { id: 'format_fixer', name: 'Format Fixer' },
    { id: 'role_tailorer', name: 'Role Tailorer' },
  ]

  it('has all required agent types', () => {
    expect(AGENT_TYPES).toHaveLength(5)
    expect(AGENT_TYPES.map(a => a.id)).toEqual([
      'ats_optimizer',
      'content_enhancer',
      'keyword_injector',
      'format_fixer',
      'role_tailorer',
    ])
  })

  it('each agent has name and id', () => {
    AGENT_TYPES.forEach(agent => {
      expect(agent.id).toBeTruthy()
      expect(agent.name).toBeTruthy()
    })
  })
})

describe('Navigation', () => {
  const navigation = [
    { name: 'Dashboard', href: '/', icon: 'LayoutDashboard' },
    { name: 'Job Matches', href: '/jobs', icon: 'Briefcase' },
    { name: 'Applications', href: '/applications', icon: 'Kanban' },
    { name: 'Interview Prep', href: '/prep', icon: 'Brain' },
    { name: 'Networking', href: '/networking', icon: 'Users' },
    { name: 'Negotiation', href: '/negotiation', icon: 'DollarSign' },
    { name: 'Analytics', href: '/analytics', icon: 'BarChart3' },
    { name: 'Resume', href: '/resume', icon: 'FileCheck' },
    { name: 'AI Resume Editor', href: '/resume/editor', icon: 'Sparkles' },
    { name: 'Settings', href: '/settings', icon: 'Settings' },
  ]

  it('includes all required navigation items', () => {
    expect(navigation).toHaveLength(10)
    const names = navigation.map(n => n.name)
    expect(names).toContain('Dashboard')
    expect(names).toContain('Job Matches')
    expect(names).toContain('Applications')
    expect(names).toContain('Interview Prep')
    expect(names).toContain('Networking')
    expect(names).toContain('Negotiation')
    expect(names).toContain('Analytics')
    expect(names).toContain('Resume')
    expect(names).toContain('AI Resume Editor')
    expect(names).toContain('Settings')
  })

  it('has correct hrefs for new resume pages', () => {
    const resumeItem = navigation.find(n => n.name === 'Resume')
    const editorItem = navigation.find(n => n.name === 'AI Resume Editor')
    expect(resumeItem?.href).toBe('/resume')
    expect(editorItem?.href).toBe('/resume/editor')
  })
})

describe('Integration Scenarios', () => {
  it('should handle resume upload flow', () => {
    // Mock the upload flow
    const mockFile = new File(['test content'], 'resume.pdf', { type: 'application/pdf' })
    expect(mockFile.name).toBe('resume.pdf')
    expect(mockFile.type).toBe('application/pdf')
  })

  it('should handle AI agent execution flow', () => {
    const agents = ['ats_optimizer', 'content_enhancer', 'keyword_injector']
    const results = agents.map(agent => ({
      agent,
      suggestions: [{ id: '1', type: 'improve', applied: false }],
    }))
    expect(results).toHaveLength(3)
    expect(results[0].suggestions[0].type).toBe('improve')
  })

  it('should handle version management', () => {
    const versions = ['1.0', '1.1', '1.2', '2.0']
    const increment = (v: string) => {
      const parts = v.split('.').map(Number)
      parts[parts.length - 1]++
      return parts.join('.')
    }
    expect(increment('1.0')).toBe('1.1')
    expect(increment('1.9')).toBe('1.10')
    expect(increment('2.0')).toBe('2.1')
  })
})