import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { useSiteContent } from "@/hooks/use-site-content";
import type { PublicService } from "@/lib/content";
import { getIcon } from "@/lib/icons";
import { Reveal } from "./Reveal";

export function ServiceCard({ service, index = 0, preview = false }: { service: PublicService; index?: number; preview?: boolean }) {
  const { pages } = useSiteContent();
  const Icon = getIcon(service.icon);
  return (
    <Reveal
      delay={(index % 5) * 70}
      variant="scale"
      className="spotlight group relative flex h-full flex-col overflow-hidden rounded-2xl glass card-interactive"
    >
      <div
        className="absolute -right-16 -top-16 size-40 rounded-full glow-orb opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        aria-hidden="true"
      />
      {service.image_url && (
        <img
          src={service.image_url}
          alt=""
          width={640}
          height={400}
          loading="lazy"
          decoding="async"
          className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
      )}
      <div className="flex flex-1 flex-col p-6">
        <span className="grid size-12 place-items-center rounded-xl border border-metal/30 bg-metal/10 text-metal transition-colors duration-300 group-hover:-rotate-6 group-hover:scale-110 group-hover:bg-metal group-hover:text-primary-foreground">
          <Icon className="size-5" />
        </span>
        <h3 className="mt-5 text-base font-semibold leading-snug text-foreground">{service.title}</h3>
        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
        {preview ? (
          <span className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-metal/30 px-3 text-[0.8rem] font-semibold text-metal-light">
            <FileText className="size-4 shrink-0" />
            {pages.serviceButton}
          </span>
        ) : (
          <Link
            to="/orcamento"
            search={{ servico: service.title }}
            aria-label={`Solicitar orçamento para ${service.title}`}
            className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-metal/30 px-3 text-[0.8rem] font-semibold text-metal-light transition-all duration-300 hover:border-metal hover:bg-metal hover:text-primary-foreground"
          >
            <FileText className="size-4 shrink-0" />
            {pages.serviceButton}
          </Link>
        )}
      </div>
    </Reveal>
  );
}

export function ServicesGrid() {
  const { services } = useSiteContent();
  if (services.length === 0) {
    return <p className="text-center text-muted-foreground">Nenhum serviço disponível no momento.</p>;
  }
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {services.map((s, i) => (
        <li key={s.id} className="scroll-mt-28">
          <ServiceCard service={s} index={i} />
        </li>
      ))}
    </ul>
  );
}
