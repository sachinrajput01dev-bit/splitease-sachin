
import { Card, CardContent } from '~/components/ui/card'
import { Skeleton } from '~/components/ui/skeleton'

const skeletonTriggerWidths = ['w-16', 'w-24', 'w-16', 'w-24', 'w-20', 'w-14']

export function GroupDetailSkeleton() {
  return (
      <div role="status" aria-live="polite">
        <span className="sr-only">Loading group details</span>

        <div aria-hidden="true">
          <Skeleton className="h-4 w-36" />

          <Card className="mt-4 rounded-2xl border-border/80 shadow-sm">
            <CardContent className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Skeleton className="h-8 w-52 max-w-full sm:h-9 sm:w-64" />
                  <Skeleton className="h-6 w-24 rounded-full" />
                </div>
                <Skeleton className="mt-3 h-4 w-full max-w-md" />
                <Skeleton className="mt-2 h-4 w-3/4 max-w-sm" />
                <Skeleton className="mt-4 h-3.5 w-48" />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="rounded-xl border border-border/70 bg-muted/40 px-4 py-2.5">
                  <Skeleton className="h-3 w-16" />
                  <Skeleton className="mt-1.5 h-5 w-20" />
                </div>
                <Skeleton className="h-10 w-24 rounded-xl" />
                <Skeleton className="h-10 w-32 rounded-xl" />
              </div>
            </CardContent>
          </Card>

          <div className="mt-5 flex items-center gap-1 overflow-hidden border-b border-border/70">
            {skeletonTriggerWidths.map((width, index) => (
              <div key={index} className="flex-none px-3 pt-2.5 pb-3">
                <Skeleton className={`h-5 ${width}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
  )
}