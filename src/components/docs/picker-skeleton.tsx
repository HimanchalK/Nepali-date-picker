"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function PickerSkeleton() {
  return (
    <div className="w-[320px] rounded-xl border border-border p-4 space-y-4">
      {/* Input skeleton */}
      <Skeleton className="h-10 w-full rounded-lg" />
      
      {/* Header skeleton */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
      
      {/* Weekday header */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="h-6 w-full rounded" />
        ))}
      </div>
      
      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: 35 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full rounded-full" />
        ))}
      </div>
    </div>
  );
}
