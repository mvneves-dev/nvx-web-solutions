import { createFileRoute } from "@tanstack/react-router";
import { FinalCTA } from "@/components/site/FinalCTA";
import { PageIntroHero } from "@/components/site/PageIntroHero";
import { useSiteContent } from "@/hooks/use-site-content";
import { PortfolioGallery } from "@/components/site/PortfolioGallery";
import { Section } from "@/components/site/Section";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/portfolio")({
  head: () =>
    pageHead({
      title: "Portfólio | Projetos demonstrativos — NVX Web Solutions",
      description:
        "Veja projetos demonstrativos da NVX Web Solutions: sites institucionais, barbearias, restaurantes, clínicas, lojas, landing pages, identidade visual e artes para redes sociais.",
      path: "/portfolio",
    }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const { pages } = useSiteContent();
  return (
    <>
      <PageIntroHero intro={pages.portfolioHero} />
      <Section className="pt-4 sm:pt-6">
        <PortfolioGallery />
      </Section>
      <FinalCTA />
    </>
  );
}
