import { createFileRoute } from "@tanstack/react-router";
import { FinalCTA } from "@/components/site/FinalCTA";
import { PageHero } from "@/components/site/PageHero";
import { PlansSection } from "@/components/site/Plans";
import { Section } from "@/components/site/Section";
import { ServicesGrid } from "@/components/site/Services";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/servicos")({
  head: () =>
    pageHead({
      title: "Serviços | Sites, Landing Pages, Redes Sociais e Identidade Visual — NVX",
      description:
        "Criação de sites profissionais, landing pages, gestão de redes sociais, posts e artes, identidade visual, Google Meu Negócio, manutenção e automação de WhatsApp.",
      path: "/servicos",
    }),
  component: ServicosPage,
});

function ServicosPage() {
  return (
    <>
      <PageHero
        eyebrow="Serviços"
        title={<>Tudo o que sua empresa precisa para <span className="text-metal-gradient">crescer online.</span></>}
        description="Escolha um serviço e peça seu orçamento — o formulário já vem com o serviço selecionado."
      />
      <Section className="pt-4 sm:pt-6">
        <ServicesGrid />
      </Section>
      <PlansSection />
      <FinalCTA />
    </>
  );
}
