import type { ReactNode } from "react";
import { Assistant } from "@/components/assistant/assistant";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#content" className="btn btn-primary fixed top-2 left-2 z-60 -translate-y-20 focus:translate-y-0">
        Skip to content
      </a>
      <Navbar />
      <main id="content" className="flex-1">
        {children}
      </main>
      <Footer />
      <Assistant />
    </div>
  );
}
