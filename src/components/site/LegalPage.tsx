import { Fragment, type ReactNode } from "react";
import { useSiteContent } from "@/hooks/use-site-content";
import type { TextItem } from "@/lib/content";
import { PageHero } from "./PageHero";

/** Replaces {empresa} and {email}; the e-mail becomes a mailto link. */
function fill(text: string, company: string, email: string): ReactNode[] {
  return text
    .replace(/\{empresa\}/g, company)
    .split(/(\{email\})/g)
    .map((part, i) =>
      part === "{email}" ? (
        <a key={i} className="text-metal-light underline" href={`mailto:${email}`}>{email}</a>
      ) : (
        <Fragment key={i}>{part}</Fragment>
      ),
    );
}

/** Section text: lines starting with "- " become a bullet list, other lines are paragraphs. */
function SectionBody({ text, company, email }: { text: string; company: string; email: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const list = line.startsWith("- ");
    const last = blocks[blocks.length - 1];
    if (last && last.list && list) last.lines.push(line.slice(2));
    else blocks.push({ list, lines: [list ? line.slice(2) : line] });
  }
  return (
    <>
      {blocks.map((b, i) =>
        b.list ? (
          <ul key={i}>{b.lines.map((l, j) => <li key={j}>{fill(l, company, email)}</li>)}</ul>
        ) : (
          <p key={i}>{fill(b.lines[0] ?? "", company, email)}</p>
        ),
      )}
    </>
  );
}

export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const { legal, company, contact } = useSiteContent();
  const title = kind === "privacy" ? legal.privacyTitle : legal.termsTitle;
  const intro = kind === "privacy" ? legal.privacyIntro : legal.termsIntro;
  const sections: TextItem[] = kind === "privacy" ? legal.privacySections : legal.termsSections;
  return (
    <>
      <PageHero eyebrow={legal.eyebrow} title={title} description={intro || undefined} />
      <section className="pb-24">
        <div className="mx-auto max-w-3xl space-y-8 px-5 text-sm leading-relaxed text-muted-foreground sm:px-8 sm:text-base [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-foreground [&_p+p]:mt-3 [&_p+ul]:mt-2 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
          {sections.map((s, i) => (
            <div key={i}>
              {s.title && <h2>{s.title}</h2>}
              <SectionBody text={s.text} company={company.name} email={contact.email} />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
