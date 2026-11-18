import { createFileRoute } from "@tanstack/react-router";
import { AboutSection } from "@/components/site/About";
import { Differentials } from "@/components/site/Differentials";
import { FinalCTA } from "@/components/site/FinalCTA";
import { Highlighted } from "@/components/site/Highlighted";
import { PageHero } from "@/components/site/PageHero";
import { useSiteContent } from "@/hooks/use-site-content";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/sobre")({
  head: () =>
    pageHead({
      title: "Sobre nós | NVX Web Solutions — Agência digital em Brasília",
      description:
        "Conheça a NVX Web Solutions, agência digital de Brasília – DF que ajuda empresas de todo o Brasil a conquistarem uma presença digital profissional.",
      path: "/sobre",
    }),
  component: SobrePage,
});

function SobrePage() {
  const { about } = useSiteContent();
  return (
    <>
      <PageHero
        eyebrow={about.eyebrow}
        title={<Highlighted text={about.pageTitle} />}
        description={about.pageDescription}
      />
      <AboutSection />
      <Differentials />
      <FinalCTA />
    </>
  );
}
