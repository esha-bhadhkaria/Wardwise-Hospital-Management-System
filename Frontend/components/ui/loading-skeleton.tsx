'use client'

import { cn } from '@/lib/utils'

interface LoadingSkeletonProps {
  rows?: number
  cols?: number
  className?: string
}

export function TableSkeleton({ rows = 5, cols = 6, className }: LoadingSkeletonProps) {
  return (
    <div className={cn('w-full overflow-hidden rounded-lg border border-border', className)}>
      {/* Header */}
      <div className="flex gap-4 p-4 border-b border-border bg-muted/30">
        {Array.from({ length: cols }).map((_, i) => (
          <div key={i} className="h-4 bg-muted rounded animate-pulse flex-1" />
        ))}
      </div>
      {/* Rows */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div key={rowIdx} className="flex gap-4 p-4 border-b border-border last:border-0">
          {Array.from({ length: cols }).map((_, colIdx) => (
            <div
              key={colIdx}
              className="h-4 bg-muted rounded animate-pulse flex-1"
              style={{ animationDelay: `${(rowIdx * cols + colIdx) * 50}ms` }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('p-4 rounded-lg border border-border space-y-3', className)}>
      <div className="h-5 bg-muted rounded animate-pulse w-2/3" />
      <div className="h-4 bg-muted rounded animate-pulse w-full" />
      <div className="h-4 bg-muted rounded animate-pulse w-4/5" />
    </div>
  )
}

export function StatSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn('p-6 rounded-lg border border-border space-y-2', className)}>
      <div className="h-4 bg-muted rounded animate-pulse w-1/2" />
      <div className="h-8 bg-muted rounded animate-pulse w-1/3" />
    </div>
  )
}
