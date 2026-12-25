import { PackageOpen, RotateCw, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyState({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="panel flex flex-col items-center gap-3 px-6 py-14 text-center">
      <PackageOpen className="size-9 text-primary" strokeWidth={1.5} aria-hidden />
      <h3 className="text-xl">{title}</h3>
      {children && <p className="max-w-md text-muted">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div role="alert" className="panel flex flex-col items-center gap-3 px-6 py-14 text-center">
      <TriangleAlert className="size-9 text-error" strokeWidth={1.5} aria-hidden />
      <h3 className="text-xl">This could not be loaded</h3>
      <p className="max-w-md text-muted">{error.message}</p>
      <button type="button" className="btn btn-primary mt-2" onClick={onRetry}>
        <RotateCw className="size-4" aria-hidden /> Try again
      </button>
    </div>
  );
}

export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div className="grid min-h-64 place-items-center" role="status">
      <span className="flex items-center gap-3 text-muted">
        <span className="loading loading-spinner text-primary" /> {label}
      </span>
    </div>
  );
}

export function RowsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="panel space-y-3 p-4" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton h-12 w-full" />
      ))}
    </div>
  );
}

export function PageHeader({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-3xl">{title}</h1>
        {children && <p className="mt-1.5 text-muted">{children}</p>}
      </div>
      {action}
    </div>
  );
}
