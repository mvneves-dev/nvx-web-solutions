import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/hooks/use-site-content";
import { getIcon } from "@/lib/icons";
import { Highlighted } from "./Highlighted";
import { Reveal } from "./Reveal";
import { Section } from "./Section";
import { SectionHeading } from "./SectionHeading";
import { cn } from "@/lib/utils";

export function PlansSection() {
  const { pages } = useSiteContent();
  const plans = pages.plans.filter((p) => p.name.trim());
  if (plans.length === 0) return null;
  return (
    <Section id="planos">
      <SectionHeading
        eyebrow={pages.plansEyebrow}
        title={<Highlighted text={pages.plansTitle} />}
        description={pages.plansDescription}
      />
      <ul className="mt-14 grid gap-5 lg:grid-cols-3">
        {plans.map((p, i) => {
          const Icon = getIcon(p.icon);
          return (
          <li key={`${p.name}-${i}`}>
            <Reveal
              delay={i * 110}
              className={cn(
                "spotlight tilt relative flex h-full flex-col rounded-3xl glass p-7 card-interactive sm:p-8",
                p.featured && "border-spin border-metal/40 shadow-metal",
              )}
            >
              {p.featured && <div className="absolute inset-x-8 top-0 h-px metal-line" aria-hidden="true" />}
              <span className="grid size-12 place-items-center rounded-xl border border-metal/30 bg-metal/10 text-metal">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-6 text-xl font-semibold text-foreground">{p.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.summary}</p>
              <ul className="mt-6 flex-1 space-y-3">
                {p.items.filter((it) => it.trim()).map((it, j) => (
                  <li key={j} className="flex items-center gap-3 text-sm text-foreground/90">
                    <Check className="size-4 shrink-0 text-metal" />
                    {it}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-xs uppercase tracking-[0.18em] text-muted-foreground">{pages.plansNote}</p>
              <Button asChild variant={p.featured ? "metal" : "metalOutline"} size="xl" className="mt-4 w-full">
                <Link to="/orcamento" search={{ pacote: p.name }} aria-label={`Solicitar orçamento para ${p.name}`}>
                  {pages.plansButton}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </Reveal>
          </li>
          );
        })}
      </ul>
    </Section>
  );
}
