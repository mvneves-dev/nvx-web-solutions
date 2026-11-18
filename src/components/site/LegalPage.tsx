import type { ReactNode } from "react";
import { PageHero } from "./PageHero";

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <>
      <PageHero eyebrow="Informações legais" title={title} description={intro} />
      <section className="pb-24">
        <div className="mx-auto max-w-3xl space-y-8 px-5 text-sm leading-relaxed text-muted-foreground sm:px-8 sm:text-base [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
          {children}
        </div>
      </section>
    </>
  );
}
