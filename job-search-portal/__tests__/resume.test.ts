import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  parseResumeFile,
  calculateATSScore,
  generateAISuggestions,
  getResumes,
  getActiveResume,
  saveResume,
  deleteResume,
  setActiveResume,
} from '@/lib/data'

// Mock fs
vi.mock('fs', () => ({
  existsSync: vi.fn().mockReturnValue(true),
  readFileSync: vi.fn().mockReturnValue('{}'),
  writeFileSync: vi.fn(),
  unlinkSync: vi.fn(),
  mkdirSync: vi.fn(),
  readdirSync: vi.fn().mockReturnValue([]),
}))

vi.mock('path', () => ({
  join: vi.fn((...args) => args.join('/')),
}))

describe('Resume Data Functions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('parseResumeFile', () => {
    it('returns parsed resume content', () => {
      const mockFile = Buffer.from('mock pdf content')
      const result = parseResumeFile(mockFile, 'test.pdf')

      expect(result).toHaveProperty('basics')
      expect(result).toHaveProperty('experience')
      expect(result).toHaveProperty('education')
      expect(result).toHaveProperty('skills')
      expect(result).toHaveProperty('projects')
      expect(result).toHaveProperty('certifications')
      expect(result.basics.name).toBe('Agrim Sharma')
      expect(result.experience.length).toBeGreaterThan(0)
    })

    it('includes all experience entries', () => {
      const mockFile = Buffer.from('mock pdf content')
      const result = parseResumeFile(mockFile, 'test.pdf')

      expect(result.experience[0].title).toContain('Software Engineering Manager')
      expect(result.experience[0].technologies).toContain('Python')
      expect(result.experience[0].technologies).toContain('AWS')
    })

    it('includes skills categories', () => {
      const mockFile = Buffer.from('mock pdf content')
      const result = parseResumeFile(mockFile, 'test.pdf')

      expect(result.skills.length).toBeGreaterThan(5)
      const categories = result.skills.map(s => s.category)
      expect(categories).toContain('Languages')
      expect(categories).toContain('Frameworks')
      expect(categories).toContain('Cloud & AWS')
    })
  })

  describe('calculateATSScore', () => {
    it('returns valid ATS score structure', () => {
      const mockContent = {
        basics: { name: 'Test', email: 'test@test.com', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: '' },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
      }

      const result = calculateATSScore(mockContent)

      expect(result).toHaveProperty('overall')
      expect(result).toHaveProperty('sections')
      expect(result).toHaveProperty('keyword_analysis')
      expect(result).toHaveProperty('issues')
      expect(typeof result.overall).toBe('number')
      expect(result.overall).toBeGreaterThanOrEqual(0)
      expect(result.overall).toBeLessThanOrEqual(100)
    })

    it('includes all section scores', () => {
      const mockContent = {
        basics: { name: 'Test', email: 'test@test.com', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: '' },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
      }

      const result = calculateATSScore(mockContent)

      expect(result.sections).toHaveProperty('format')
      expect(result.sections).toHaveProperty('keywords')
      expect(result.sections).toHaveProperty('structure')
      expect(result.sections).toHaveProperty('readability')
      expect(result.sections).toHaveProperty('contact')
    })

    it('includes keyword analysis', () => {
      const mockContent = {
        basics: { name: 'Test', email: 'test@test.com', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: '' },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
      }

      const result = calculateATSScore(mockContent)

      expect(result.keyword_analysis).toHaveProperty('found')
      expect(result.keyword_analysis).toHaveProperty('missing')
      expect(result.keyword_analysis).toHaveProperty('density')
      expect(Array.isArray(result.keyword_analysis.found)).toBe(true)
      expect(Array.isArray(result.keyword_analysis.missing)).toBe(true)
    })

    it('identifies issues when contact info missing', () => {
      const mockContent = {
        basics: { name: 'Test', email: 'test@test.com', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: '' },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
      }

      const result = calculateATSScore(mockContent)

      expect(result.issues.length).toBeGreaterThan(0)
      const contactIssues = result.issues.filter(i => i.section === 'Contact')
      expect(contactIssues.length).toBeGreaterThan(0)
    })
  })

  describe('generateAISuggestions', () => {
    it('returns array of suggestions', () => {
      const mockContent = {
        basics: { name: 'Test', email: 'test@test.com', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: 'Test summary' },
        experience: [{ id: '1', title: 'Engineer', company: 'Test', location: '', start_date: '', end_date: '', current: true, highlights: [], technologies: [] }],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
      }

      const result = generateAISuggestions(mockContent)

      expect(Array.isArray(result)).toBe(true)
      expect(result.length).toBeGreaterThan(0)
    })

    it('each suggestion has required fields', () => {
      const mockContent = {
        basics: { name: 'Test', email: 'test@test.com', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: 'Test summary' },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
      }

      const result = generateAISuggestions(mockContent)

      result.forEach(suggestion => {
        expect(suggestion).toHaveProperty('id')
        expect(suggestion).toHaveProperty('type')
        expect(suggestion).toHaveProperty('section')
        expect(suggestion).toHaveProperty('original')
        expect(suggestion).toHaveProperty('suggested')
        expect(suggestion).toHaveProperty('reason')
        expect(suggestion).toHaveProperty('priority')
        expect(suggestion).toHaveProperty('applied')
        expect(['improve', 'add', 'remove', 'reformat', 'keyword']).toContain(suggestion.type)
        expect(['high', 'medium', 'low']).toContain(suggestion.priority)
        expect(typeof suggestion.applied).toBe('boolean')
      })
    })

    it('includes suggestions for different sections', () => {
      const mockContent = {
        basics: { name: 'Test', email: 'test@test.com', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: 'Test summary' },
        experience: [],
        education: [],
        skills: [],
        projects: [],
        certifications: [],
      }

      const result = generateAISuggestions(mockContent)

      const sections = result.map(s => s.section)
      expect(sections).toContain('Summary')
      expect(sections).toContain('Experience')
      expect(sections).toContain('Skills')
    })
  })

  describe('Resume CRUD Operations', () => {
    it('getResumes returns array', () => {
      const result = getResumes()
      expect(Array.isArray(result)).toBe(true)
    })

    it('getActiveResume returns null or resume', () => {
      const result = getActiveResume()
      expect(result === null || typeof result === 'object').toBe(true)
    })

    it('saveResume does not throw', () => {
      const mockResume = {
        id: 'test_1',
        name: 'Test',
        version: '1.0',
        file_name: 'test.pdf',
        file_size: 100,
        file_type: 'pdf' as const,
        uploaded_at: new Date().toISOString(),
        parsed_content: {
          basics: { name: '', email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: '' },
          experience: [],
          education: [],
          skills: [],
          projects: [],
          certifications: [],
        },
        is_active: true,
      }

      expect(() => saveResume(mockResume)).not.toThrow()
    })

    it('deleteResume does not throw', () => {
      expect(() => deleteResume('test_1')).not.toThrow()
    })

    it('setActiveResume does not throw', () => {
      expect(() => setActiveResume('test_1')).not.toThrow()
    })
  })
})

describe('ATS Score Calculation Logic', () => {
  it('scores higher for complete profiles', () => {
    const completeProfile = {
      basics: {
        name: 'Test User',
        email: 'test@example.com',
        phone: '123-456-7890',
        location: 'City, Country',
        linkedin: 'linkedin.com/in/test',
        github: 'github.com/test',
        portfolio: 'portfolio.com',
        summary: 'Experienced engineer with 10+ years...',
      },
      experience: [
        { id: '1', title: 'Senior Engineer', company: 'Tech Corp', location: 'City', start_date: '2020-01', end_date: '2023-01', current: false, highlights: ['Achievement 1', 'Achievement 2'], technologies: ['Python', 'AWS'] },
        { id: '2', title: 'Engineer', company: 'Startup', location: 'City', start_date: '2018-01', end_date: '2020-01', current: false, highlights: ['Achievement 3'], technologies: ['Java', 'Spring'] },
      ],
      education: [{ id: '1', degree: 'BS Computer Science', school: 'University', location: 'City', graduation_date: '2017-05' }],
      skills: [
        { category: 'Languages', skills: ['Python', 'Java', 'JavaScript'] },
        { category: 'Frameworks', skills: ['Django', 'Spring', 'React'] },
        { category: 'Cloud', skills: ['AWS', 'Docker', 'Kubernetes'] },
      ],
      projects: [],
      certifications: [],
    }

    const incompleteProfile = {
      basics: { name: 'Test', email: 'test@test.com', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: '' },
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
    }

    const completeScore = calculateATSScore(completeProfile)
    const incompleteScore = calculateATSScore(incompleteProfile)

    expect(completeScore.overall).toBeGreaterThan(incompleteScore.overall)
  })
})

describe('AI Suggestion Quality', () => {
  it('generates actionable suggestions', () => {
    const mockContent = {
      basics: { name: 'Test', email: 'test@test.com', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: 'I am a software engineer' },
      experience: [{ id: '1', title: 'Engineer', company: 'Test', location: '', start_date: '', end_date: '', current: true, highlights: ['Worked on stuff'], technologies: ['Python'] }],
      education: [],
      skills: [{ category: 'Languages', skills: ['Python'] }],
      projects: [],
      certifications: [],
    }

    const suggestions = generateAISuggestions(mockContent)

    // Should have high-priority suggestions
    const highPriority = suggestions.filter(s => s.priority === 'high')
    expect(highPriority.length).toBeGreaterThan(0)

    // Should have specific reasons
    suggestions.forEach(s => {
      expect(s.reason.length).toBeGreaterThan(10)
      expect(s.suggested.length).toBeGreaterThan(s.original.length || 0)
    })
  })

  it('suggests relevant keywords for target roles', () => {
    const mockContent = {
      basics: { name: 'Test', email: 'test@test.com', phone: '', location: '', linkedin: '', github: '', portfolio: '', summary: '' },
      experience: [],
      education: [],
      skills: [{ category: 'Languages', skills: ['Python'] }],
      projects: [],
      certifications: [],
    }

    const suggestions = generateAISuggestions(mockContent, 'Platform Engineer')

    const keywordSuggestions = suggestions.filter(s => s.type === 'keyword')
    expect(keywordSuggestions.length).toBeGreaterThan(0)

    // Should suggest platform engineering keywords
    const allSuggested = keywordSuggestions.flatMap(s => s.suggested.split(', '))
    const hasPlatformKeywords = allSuggested.some(k =>
      ['Kubernetes', 'Terraform', 'CI/CD', 'GitOps', 'Prometheus'].some(pk => k.includes(pk))
    )
    expect(hasPlatformKeywords).toBe(true)
  })
})