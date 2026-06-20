import * as React from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline'
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
        {
          'bg-blue-600 text-white border-transparent': variant === 'default',
          'bg-gray-100 text-gray-900 border-transparent': variant === 'secondary',
          'bg-red-500 text-white border-transparent': variant === 'destructive',
          'text-gray-900': variant === 'outline',
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
