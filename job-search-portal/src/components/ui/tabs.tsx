'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface TabsContextValue<T extends string> {
  value: T
  onValueChange: (value: T) => void
  variant?: 'default' | 'underline'
}

const TabsContext = React.createContext<TabsContextValue<string> | null>(null)

function useTabsContext<T extends string>() {
  const context = React.useContext(TabsContext) as TabsContextValue<T> | null
  if (!context) {
    throw new Error('Tabs components must be used within Tabs')
  }
  return context
}

interface TabsProps<T extends string = string> extends React.HTMLAttributes<HTMLDivElement> {
  value?: T
  onValueChange?: (value: T) => void
  defaultValue?: T
  variant?: 'default' | 'underline'
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps<any>>(
  ({ className, value, onValueChange, defaultValue, variant = 'default', children, ...props }, ref) => {
    const isControlled = value !== undefined
    const [uncontrolledValue, setUncontrolledValue] = React.useState(defaultValue || '')

    const currentValue = isControlled ? value : uncontrolledValue
    const handleValueChange = React.useCallback((newValue: any) => {
      if (!isControlled) {
        setUncontrolledValue(newValue)
      }
      onValueChange?.(newValue)
    }, [isControlled, onValueChange])

    return (
      <TabsContext.Provider value={{ value: currentValue, onValueChange: handleValueChange, variant }}>
        <div ref={ref} className={cn('flex flex-col space-y-4', className)} {...props}>
          {children}
        </div>
      </TabsContext.Provider>
    )
  }
)
Tabs.displayName = 'Tabs'

interface TabsListProps extends React.HTMLAttributes<HTMLDivElement> {}

const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ className, children, ...props }, ref) => {
    const { variant } = useTabsContext()

    return (
      <div
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-md bg-muted p-1 text-muted-foreground',
          variant === 'underline' && 'bg-transparent p-0',
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
TabsList.displayName = 'TabsList'

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string
  disabled?: boolean
}

const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ className, value, disabled, children, ...props }, ref) => {
    const { value: currentValue, onValueChange, variant } = useTabsContext()
    const isActive = currentValue === value

    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
          variant === 'default' && cn(
            isActive ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground hover:bg-accent',
            className
          ),
          variant === 'underline' && cn(
            isActive ? 'text-foreground border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground border-b-2 border-transparent',
            'bg-transparent',
            className
          )
        )}
        disabled={disabled}
        onClick={() => !disabled && onValueChange(value)}
        {...props}
      >
        {children}
      </button>
    )
  }
)
TabsTrigger.displayName = 'TabsTrigger'

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string
  forceMount?: boolean
}

const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, value, forceMount, children, ...props }, ref) => {
    const { value: currentValue } = useTabsContext()
    const isActive = currentValue === value

    if (!forceMount && !isActive) {
      return null
    }

    return (
      <div
        ref={ref}
        className={cn('mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2', className)}
        hidden={!isActive}
        {...props}
      >
        {children}
      </div>
    )
  }
)
TabsContent.displayName = 'TabsContent'

export { Tabs, TabsList, TabsTrigger, TabsContent }