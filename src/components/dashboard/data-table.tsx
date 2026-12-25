import type { ReactNode } from "react";

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  align?: "right";
  /** Used for the row's main content and actions, which need no label on small screens. */
  plain?: boolean;
}

/** A table on wide screens. On narrow ones each row becomes a card with labelled values. */
export function DataTable<T extends { _id: string }>({ rows, columns, label }: { rows: T[]; columns: Column<T>[]; label: string }) {
  return (
    <div className="panel overflow-x-auto max-xl:border-0 max-xl:bg-transparent">
      <table className="w-full text-left text-[0.95rem] max-xl:block" aria-label={label}>
        <thead className="max-xl:sr-only">
          <tr className="border-b border-base-300">
            {columns.map((column) => (
              <th key={column.header} scope="col" className={`px-4 py-3 text-sm font-semibold whitespace-nowrap text-muted ${column.align ? "text-right" : ""}`}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="max-xl:grid max-xl:gap-3 md:max-xl:grid-cols-2">
          {rows.map((row) => (
            <tr
              key={row._id}
              className="border-base-300 last:border-0 max-xl:block max-xl:rounded-box max-xl:border! max-xl:bg-base-100 max-xl:p-4 xl:border-b xl:hover:bg-base-200/60"
            >
              {columns.map((column) => (
                <td
                  key={column.header}
                  className={`px-4 py-3 align-middle max-xl:px-0 max-xl:py-1.5 ${column.align ? "xl:text-right" : ""} ${column.plain ? "max-xl:block" : "max-xl:flex max-xl:items-center max-xl:justify-between max-xl:gap-4 max-xl:text-right"}`}
                >
                  {!column.plain && (
                    <span className="text-sm font-medium text-muted xl:hidden" aria-hidden>
                      {column.header}
                    </span>
                  )}
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
