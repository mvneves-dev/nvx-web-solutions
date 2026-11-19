import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AboutSection } from "@/components/site/About";
import { Differentials } from "@/components/site/Differentials";
import { FAQSection } from "@/components/site/FAQ";
import { FinalCTA } from "@/components/site/FinalCTA";
import { Hero } from "@/components/site/Hero";
import { Marquee } from "@/components/site/Marquee";
import { PlansSection } from "@/components/site/Plans";
import { PortfolioGallery } from "@/components/site/PortfolioGallery";
import { ProcessSteps } from "@/components/site/Process";
import { Section } from "@/components/site/Section";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ServicesGrid } from "@/components/site/Services";
import { TestimonialsSection } from "@/components/site/Testimonials";
import { Highlighted } from "@/components/site/Highlighted";
import { useSiteContent } from "@/hooks/use-site-content";
import type { SiteContent } from "@/lib/content";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: ({ matches }) => {
    // SEO title/description are edited in the admin panel and loaded by the root route.
    const seo = (matches[0]?.loaderData as SiteContent | undefined)?.seo;
    const head = pageHead({
      title: seo?.title || "NVX Web Solutions | Criação de Sites e Soluções Digitais",
      description:
        seo?.description ||
        "Criação de sites profissionais, landing pages, gestão de redes sociais, identidade visual e soluções digitais para empresas em Brasília e em todo o Brasil.",
      path: "/",
    });
    const image = seo?.ogImageUrl;
    if (image && /^https:\/\//.test(image)) {
      head.meta.push({ property: "og:image", content: image }, { name: "twitter:image", content: image });
    }
    return head;
  },
  component: Index,
});

function Index() {
  const { home } = useSiteContent();
  return (
    <>
      <Hero />
      <Marquee />
      <AboutSection />

      <Section id="servicos" tone="soft">
        <SectionHeading
          eyebrow={home.servicesEyebrow}
          title={<Highlighted text={home.servicesTitle} />}
          description={home.servicesDescription}
        />
        <div className="mt-14">
          <ServicesGrid />
        </div>
      </Section>

      <Differentials />

      <Section id="portfolio">
        <SectionHeading
          eyebrow="Portfólio"
          title={<Highlighted text={home.portfolioTitle} />}
          description={home.portfolioDescription}
        />
        <div className="mt-12">
          <PortfolioGallery limit={6} showFilters={false} />
        </div>
        <div className="mt-10 text-center">
          <Button asChild variant="metalOutline" size="xl">
            <Link to="/portfolio">
              Ver portfólio completo
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </Section>

      <Section tone="soft">
        <SectionHeading
          eyebrow="Como funciona"
          title="Seu projeto começa com uma ideia. Nós ajudamos a transformá-la em realidade."
        />
        <div className="mt-14">
          <ProcessSteps />
        </div>
      </Section>

      <PlansSection />
      <TestimonialsSection />
      <FAQSection />
      <FinalCTA />
    </>
  );
}
