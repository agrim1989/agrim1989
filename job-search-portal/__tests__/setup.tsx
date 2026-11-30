import '@testing-library/jest-dom'
import { vi } from 'vitest'
import React from 'react'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}))

// Mock next-themes
vi.mock('next-themes', () => ({
  ThemeProvider: ({ children }: { children: React.ReactNode }) => children,
  useTheme: () => ({ theme: 'light', setTheme: vi.fn(), resolvedTheme: 'light' }),
}))

// Mock lucide-react
vi.mock('lucide-react', () => {
  const icons = [
    'LayoutDashboard', 'Briefcase', 'Kanban', 'FileText', 'BarChart3', 'Settings',
    'Brain', 'Users', 'DollarSign', 'FileCheck', 'Sparkles', 'Target', 'Zap',
    'Upload', 'Download', 'CheckCircle', 'Trash2', 'Edit', 'Eye', 'AlertCircle',
    'Star', 'FileQuestion', 'Code', 'FolderKanban', 'Award', 'GraduationCap',
    'GitBranch', 'Loader2', 'Plus', 'Minus', 'Edit2', 'XCircle', 'ArrowUp',
    'ArrowDown', 'Copy', 'RefreshCw', 'Briefcase', 'TrendingUp', 'Clock',
    'Users', 'BarChart2', 'PieChart', 'Activity', 'ArrowUpRight', 'ArrowDownRight',
    'Link2', 'Mail', 'MessageSquare', 'Calendar', 'Building2', 'Layers', 'HelpCircle',
    'BookOpen', 'Search', 'Filter', 'ChevronDown', 'ExternalLink', 'MapPin',
    'Globe', 'Shield', 'Bell', 'Database', 'RefreshCw', 'User', 'Briefcase'
  ]

  const mockComponents: Record<string, React.ComponentType<any>> = {}
  icons.forEach(name => {
    mockComponents[name] = ({ className, ...props }: any) =>
      React.createElement('svg', { className, ...props, 'data-testid': name.toLowerCase() })
  })

  return mockComponents
})

// Mock Recharts
vi.mock('recharts', () => ({
  BarChart: ({ children, ...props }: any) => React.createElement('div', { 'data-testid': 'barchart', ...props }, children),
  Bar: (props: any) => React.createElement('div', { 'data-testid': 'bar', ...props }),
  XAxis: (props: any) => React.createElement('div', { 'data-testid': 'xaxis', ...props }),
  YAxis: (props: any) => React.createElement('div', { 'data-testid': 'yaxis', ...props }),
  CartesianGrid: (props: any) => React.createElement('div', { 'data-testid': 'cartesiangrid', ...props }),
  Tooltip: (props: any) => React.createElement('div', { 'data-testid': 'tooltip', ...props }),
  ResponsiveContainer: ({ children, ...props }: any) => React.createElement('div', { 'data-testid': 'responsivecontainer', ...props }, children),
  PieChart: ({ children, ...props }: any) => React.createElement('div', { 'data-testid': 'piechart', ...props }, children),
  Pie: (props: any) => React.createElement('div', { 'data-testid': 'pie', ...props }),
  Cell: (props: any) => React.createElement('div', { 'data-testid': 'cell', ...props }),
  LineChart: ({ children, ...props }: any) => React.createElement('div', { 'data-testid': 'linechart', ...props }, children),
  Line: (props: any) => React.createElement('div', { 'data-testid': 'line', ...props }),
}))

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// Mock URL.createObjectURL
URL.createObjectURL = vi.fn()
URL.revokeObjectURL = vi.fn()