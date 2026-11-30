'use client'

import { cn } from '@/lib/utils'
import { Check, ChevronRight, Loader2, X } from 'lucide-react'
import React from 'react'

export interface Step {
  id: string
  label: string
  description: string
  icon: React.ReactNode
  href?: string
  disabled?: boolean
  completed?: boolean
  active?: boolean
  hasError?: boolean
}

interface StepperProps {
  steps: Step[]
  currentStep: string
  onStepClick?: (stepId: string) => void
  className?: string
  variant?: 'horizontal' | 'vertical'
  showDescriptions?: boolean
  subStepProgress?: number // 0-100 progress within current step
}

export function Stepper({
  steps,
  currentStep,
  onStepClick,
  className,
  variant = 'horizontal',
  showDescriptions = true,
  subStepProgress = 0,
}: StepperProps) {
  const currentIndex = steps.findIndex(s => s.id === currentStep)
  const stepProgress = (currentIndex / (steps.length - 1)) * 100
  const subProgress = (subStepProgress / 100) * (100 / (steps.length - 1))
  const totalProgress = Math.min(stepProgress + subProgress, 100)

  if (variant === 'horizontal') {
    return (
      <div className={cn('w-full', className)}>
        <div className="relative">
          {/* Connecting line */}
          <div className="absolute top-6 left-0 right-0 h-1 bg-muted -z-10" />
          <div
            className="absolute top-6 left-0 h-1 bg-primary -z-10 transition-all duration-300"
            style={{ width: `${totalProgress}%` }}
          />
        </div>

        <div className="flex items-start justify-between pt-4">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className="flex flex-col items-center flex-1 relative z-10"
              onClick={() => !step.disabled && onStepClick?.(step.id)}
            >
              {/* Step Circle */}
              <div
                className={cn(
                  'relative w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-300',
                  step.completed
                    ? 'bg-primary border-primary text-primary-foreground'
                    : step.hasError
                    ? 'bg-destructive border-destructive text-destructive-foreground'
                    : step.active
                    ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/20'
                    : 'bg-background border-muted text-muted-foreground',
                  !step.disabled && 'cursor-pointer hover:scale-110'
                )}
              >
                {step.completed ? (
                  <Check className="w-5 h-5" />
                ) : step.hasError ? (
                  <X className="w-5 h-5" />
                ) : step.active ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <span className="text-sm font-bold">{index + 1}</span>
                )}
              </div>

              {/* Step Label */}
              <div className="mt-3 text-center px-2">
                <p
                  className={cn(
                    'font-medium text-sm transition-colors',
                    step.active || step.completed
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                  )}
                >
                  {step.label}
                </p>
                {showDescriptions && step.description && (
                  <p className="text-xs text-muted-foreground mt-1 max-w-[120px] truncate">
                    {step.description}
                  </p>
                )}
              </div>

              {/* Chevron between steps */}
              {index < steps.length - 1 && (
                <div className="absolute top-6 left-1/2 w-full h-1 -z-10" />
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Vertical variant
  return (
    <div className={cn('space-y-6', className)}>
      {steps.map((step, index) => (
        <div
          key={step.id}
          className="flex gap-4 group"
          onClick={() => !step.disabled && onStepClick?.(step.id)}
        >
          {/* Vertical line */}
          <div className="relative flex-shrink-0">
            <div
              className={cn(
                'w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all duration-300',
                step.completed
                  ? 'bg-primary border-primary text-primary-foreground'
                  : step.hasError
                  ? 'bg-destructive border-destructive text-destructive-foreground'
                  : step.active
                  ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/20'
                  : 'bg-background border-muted text-muted-foreground',
                !step.disabled && 'cursor-pointer hover:scale-110'
              )}
            >
              {step.completed ? (
                <Check className="w-5 h-5" />
              ) : step.hasError ? (
                <X className="w-5 h-5" />
              ) : step.active ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <span className="text-sm font-bold">{index + 1}</span>
              )}
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  'absolute left-4 top-10 bottom-0 w-0.5',
                  step.completed ? 'bg-primary' : 'bg-muted'
                )}
              />
            )}
          </div>

          {/* Step Content */}
          <div className="flex-1 min-w-0 pt-1">
            <div className="flex items-center gap-3">
              <h3
                className={cn(
                  'font-medium transition-colors',
                  step.active || step.completed ? 'text-foreground' : 'text-muted-foreground'
                )}
              >
                {step.label}
              </h3>
              {step.active && (
                <span className="px-2 py-0.5 text-xs bg-primary/10 text-primary rounded-full animate-pulse">
                  Current
                </span>
              )}
              {step.completed && (
                <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full">
                  Done
                </span>
              )}
              {step.hasError && (
                <span className="px-2 py-0.5 text-xs bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-full">
                  Error
                </span>
              )}
            </div>
            {showDescriptions && step.description && (
              <p className="text-sm text-muted-foreground mt-1 ml-12">
                {step.description}
              </p>
            )}
          </div>

          {/* Chevron */}
          {!step.disabled && (
            <ChevronRight
              className={cn(
                'text-muted-foreground flex-shrink-0 self-center transition-colors',
                (step.active || step.completed) && 'text-primary'
              )}
            />
          )}
        </div>
      ))}
    </div>
  )
}