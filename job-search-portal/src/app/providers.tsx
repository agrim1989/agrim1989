'use client'

import * as React from 'react'
import { ThemeProvider, type ThemeProviderProps } from 'next-themes'
import { ResumeProvider } from '@/lib/resume-context'

export function Providers({ children, ...props }: ThemeProviderProps) {
  return (
    <ThemeProvider {...props}>
      <ResumeProvider>{children}</ResumeProvider>
    </ThemeProvider>
  )
}