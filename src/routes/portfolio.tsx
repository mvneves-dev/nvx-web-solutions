import { createFileRoute } from "@tanstack/react-router";
import { FinalCTA } from "@/components/site/FinalCTA";
import { PageHero } from "@/components/site/PageHero";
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
  return (
    <>
      <PageHero
        eyebrow="Portfólio"
        title={<>Ideias que viram <span className="text-metal-gradient">presença digital.</span></>}
        description="Estamos construindo nosso portfólio. Os projetos abaixo são demonstrações conceituais, criadas para ilustrar o padrão do nosso trabalho — não representam clientes reais."
      />
      <Section className="pt-4 sm:pt-6">
        <PortfolioGallery />
      </Section>
      <FinalCTA />
    </>
  );
}
