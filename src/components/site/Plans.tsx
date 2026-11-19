import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Layers3, MonitorSmartphone, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";
import { cn } from "@/lib/utils";

const plans = [
  {
    icon: MonitorSmartphone,
    name: "Presença Digital",
    summary: "Sites e landing pages.",
    items: ["Sites profissionais", "Landing pages", "Google Meu Negócio"],
  },
  {
    icon: Palette,
    name: "Marca e Conteúdo",
    summary: "Identidade visual e redes sociais.",
    items: ["Identidade visual e logotipo", "Gestão de redes sociais", "Posts, artes e Instagram"],
    featured: true,
  },
  {
    icon: Layers3,
    name: "Soluções Completas",
    summary: "Combinação de serviços digitais.",
    items: ["Serviços combinados", "Consultoria de presença digital", "Manutenção e automação"],
  },
];

export function PlansSection() {
  return (
    <Section id="planos">
      <SectionHeading
        eyebrow="Planos e orçamentos"
        title={<>Soluções que cabem no <span className="text-metal-gradient">seu negócio.</span></>}
        description="Cada empresa possui necessidades e objetivos diferentes. Por isso, desenvolvemos propostas personalizadas com valores acessíveis e transparentes."
      />
      <ul className="mt-14 grid gap-5 lg:grid-cols-3">
        {plans.map((p, i) => (
          <li key={p.name}>
            <Reveal
              delay={i * 110}
              className={cn(
                "spotlight tilt relative flex h-full flex-col rounded-3xl glass p-7 card-interactive sm:p-8",
                p.featured && "border-spin border-metal/40 shadow-metal",
              )}
            >
              {p.featured && <div className="absolute inset-x-8 top-0 h-px metal-line" aria-hidden="true" />}
              <span className="grid size-12 place-items-center rounded-xl border border-metal/30 bg-metal/10 text-metal">
                <p.icon className="size-5" />
              </span>
              <h3 className="mt-6 text-xl font-semibold text-foreground">{p.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.summary}</p>
              <ul className="mt-6 flex-1 space-y-3">
                {p.items.map((it) => (
                  <li key={it} className="flex items-center gap-3 text-sm text-foreground/90">
                    <Check className="size-4 shrink-0 text-metal" />
                    {it}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-xs uppercase tracking-[0.18em] text-muted-foreground">Proposta personalizada</p>
              <Button asChild variant={p.featured ? "metal" : "metalOutline"} size="xl" className="mt-4 w-full">
                <Link to="/orcamento" search={{ pacote: p.name }} aria-label={`Solicitar orçamento para ${p.name}`}>
                  Solicitar orçamento
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </Reveal>
          </li>
        ))}
      </ul>
    </Section>
  );
}
