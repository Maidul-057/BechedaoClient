import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (page: number) => void }) {
  if (totalPages <= 1) return null;
  // First, last, and the pages around the current one.
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (number) => number === 1 || number === totalPages || Math.abs(number - page) <= 1,
  );
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-1">
      <button type="button" className="btn btn-ghost btn-square" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        <ChevronLeft className="size-5" aria-hidden />
      </button>
      {pages.map((number, i) => (
        <span key={number} className="flex items-center gap-1">
          {i > 0 && number - pages[i - 1] > 1 && <span className="px-1 text-muted">…</span>}
          <button
            type="button"
            className={`btn btn-square ${number === page ? "btn-primary" : "btn-ghost"}`}
            aria-current={number === page ? "page" : undefined}
            aria-label={`Page ${number}`}
            onClick={() => onChange(number)}
          >
            {number}
          </button>
        </span>
      ))}
      <button type="button" className="btn btn-ghost btn-square" disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Next page">
        <ChevronRight className="size-5" aria-hidden />
      </button>
    </nav>
  );
}
