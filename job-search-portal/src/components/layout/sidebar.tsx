'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Briefcase,
  Kanban,
  FileText,
  BarChart3,
  Settings,
  Brain,
  Users,
  DollarSign,
  FileCheck,
  Sparkles,
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard, exact: true },
  { name: 'Job Matches', href: '/jobs', icon: Briefcase, exact: true },
  { name: 'Applications', href: '/applications', icon: Kanban, exact: true },
  { name: 'Interview Prep', href: '/prep', icon: Brain, exact: true },
  { name: 'Networking', href: '/networking', icon: Users, exact: true },
  { name: 'Negotiation', href: '/negotiation', icon: DollarSign, exact: true },
  { name: 'Analytics', href: '/analytics', icon: BarChart3, exact: true },
  { name: 'Resume', href: '/resume', icon: FileCheck, exact: true },
  { name: 'AI Resume Editor', href: '/resume/editor', icon: Sparkles, exact: true },
  { name: 'Workflow', href: '/workflow', icon: Sparkles, exact: true },
  { name: 'Settings', href: '/settings', icon: Settings, exact: true },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card transition-all duration-300">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center justify-between border-b px-6">
          <Link href="/" className="flex items-center gap-2 font-semibold text-lg">
            <Briefcase className="h-6 w-6 text-primary" />
            <span>JobSearch</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4" aria-label="Main navigation">
          {navigation.map((item) => {
            const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href)
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                {item.name}
              </Link>
            )
          })}
        </nav>

        {/* Footer */}
        <div className="border-t p-4">
          <p className="text-xs text-muted-foreground text-center">
            Data from .job-search agents
          </p>
        </div>
      </div>
    </aside>
  )
}