import React from 'react';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = '' }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-muted rounded-md ${className}`}
    />
  );
}

export function FormSkeleton() {
  return (
    <div className="space-y-6">
      <div className="section-card p-6 space-y-4">
        <Skeleton className="h-5 w-40" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={`form-skel-${i + 1}`} className="space-y-2">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-9 w-full" />
            </div>
          ))}
        </div>
      </div>
      <div className="section-card p-6 space-y-4">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-32 w-full" />
      </div>
      <div className="section-card p-6 space-y-4">
        <Skeleton className="h-5 w-52" />
        <Skeleton className="h-48 w-full" />
      </div>
    </div>
  );
}

export function TimetableGridSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={`grid-skel-${i + 1}`} className="flex gap-3">
          <Skeleton className="h-14 w-20 flex-shrink-0" />
          {Array.from({ length: 5 }).map((_, j) => (
            <Skeleton key={`grid-cell-${i + 1}-${j + 1}`} className="h-14 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}