import type { PageIntro } from "@/lib/content";
import { Highlighted } from "./Highlighted";
import { PageHero } from "./PageHero";

/** Page top driven by the local site settings. */
export function PageIntroHero({ intro }: { intro: PageIntro }) {
  return <PageHero eyebrow={intro.eyebrow} title={<Highlighted text={intro.title} />} description={intro.description || undefined} />;
}
