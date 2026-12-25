import type { ReactNode } from "react";

export function AuthShell({ title, intro, children, footer }: { title: string; intro: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="shell flex justify-center py-12">
      <div className="w-full max-w-lg">
        <div className="panel overflow-hidden shadow-card">
          <div className="awning" aria-hidden />
          <div className="px-6 pt-5 pb-8 sm:px-9">
            <h1 className="text-3xl">{title}</h1>
            <p className="mt-1.5 mb-6 text-muted">{intro}</p>
            {children}
          </div>
        </div>
        <p className="mt-5 text-center text-muted">{footer}</p>
      </div>
    </div>
  );
}
