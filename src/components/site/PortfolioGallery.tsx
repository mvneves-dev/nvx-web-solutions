import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Expand, ImageOff, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useSiteContent } from "@/hooks/use-site-content";
import { publicPortfolioQuery, type PortfolioProject } from "@/lib/portfolio";
import { categoryLabel, portfolioCategories } from "@/lib/site";
import { cn } from "@/lib/utils";
import { messages } from "@/lib/whatsapp";
import { Reveal } from "./Reveal";
import { WhatsAppButton } from "./WhatsAppLink";

function DemoBadge({ demo }: { demo: boolean }) {
  const { pages } = useSiteContent();
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em]",
        demo ? "bg-ink/80 text-metal-light ring-1 ring-metal/40 backdrop-blur" : "bg-metal-gradient text-primary-foreground",
      )}
    >
      {demo ? pages.portfolioDemoBadge : pages.portfolioRealBadge}
    </span>
  );
}

export function PortfolioGallery({ limit, showFilters = true }: { limit?: number; showFilters?: boolean }) {
  const { data, isLoading, isError, refetch, isFetching } = useQuery(publicPortfolioQuery);
  const [filter, setFilter] = useState<string>("all");
  const [selected, setSelected] = useState<PortfolioProject | null>(null);

  const available = useMemo(
    () => portfolioCategories.filter((c) => data?.some((p) => p.category === c.value)),
    [data],
  );

  const visible = useMemo(() => {
    const list = (data ?? []).filter((p) => filter === "all" || p.category === filter);
    return typeof limit === "number" ? list.slice(0, limit) : list;
  }, [data, filter, limit]);

  return (
    <div>
      {showFilters && available.length > 0 && (
        <div role="group" aria-label="Filtrar projetos por categoria" className="mb-10 flex flex-wrap justify-center gap-2">
          {[{ value: "all", label: "Todos" }, ...available].map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setFilter(c.value)}
              aria-pressed={filter === c.value}
              className={cn(
                "min-h-10 rounded-full border px-4 text-sm font-medium transition-all duration-300",
                filter === c.value
                  ? "border-metal bg-metal text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-metal/50 hover:text-foreground",
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      {isLoading && (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Carregando projetos">
          {Array.from({ length: limit ?? 6 }).map((_, i) => (
            <li key={i} className="overflow-hidden rounded-2xl glass">
              <Skeleton className="aspect-[10/7] w-full rounded-none bg-muted" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-4 w-1/3 bg-muted" />
                <Skeleton className="h-5 w-2/3 bg-muted" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {isError && (
        <div role="alert" className="mx-auto max-w-md rounded-2xl glass p-8 text-center">
          <ImageOff className="mx-auto size-8 text-metal" />
          <p className="mt-4 font-semibold text-foreground">Não foi possível carregar o portfólio.</p>
          <p className="mt-2 text-sm text-muted-foreground">Verifique sua conexão e tente novamente.</p>
          <Button variant="metalOutline" size="pill" className="mt-5" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
            Tentar novamente
          </Button>
        </div>
      )}

      {!isLoading && !isError && visible.length === 0 && (
        <p className="text-center text-muted-foreground">Nenhum projeto publicado nesta categoria ainda.</p>
      )}

      {!isLoading && !isError && visible.length > 0 && (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p, i) => (
            <li key={p.id}>
              <Reveal delay={(i % 3) * 90} className="group flex h-full flex-col overflow-hidden rounded-2xl glass card-interactive">
                <button
                  type="button"
                  onClick={() => setSelected(p)}
                  className="relative block aspect-[10/7] overflow-hidden text-left"
                  aria-label={`Ampliar ${p.title}`}
                >
                  {p.src ? (
                    <img
                      src={p.src}
                      alt={`${p.title} — ${categoryLabel(p.category)}`}
                      width={1280}
                      height={896}
                      loading="lazy"
                      decoding="async"
                      className={cn("h-full w-full object-cover transition-transform duration-700 group-hover:scale-105", p.is_demo && "grayscale contrast-105")}
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center bg-muted text-muted-foreground">
                      <ImageOff className="size-8" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" aria-hidden="true" />
                  <div className="absolute left-4 top-4">
                    <DemoBadge demo={p.is_demo} />
                  </div>
                  <span className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-ink/70 text-metal-light opacity-0 ring-1 ring-metal/30 transition-opacity duration-300 group-hover:opacity-100">
                    <Expand className="size-4" />
                  </span>
                </button>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-metal">{categoryLabel(p.category)}</p>
                  <h3 className="mt-2 text-lg font-semibold text-foreground">{p.title}</h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm text-muted-foreground">{p.description}</p>
                  {p.project_url && (
                    <a
                      href={p.project_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-metal-light underline-offset-4 hover:underline"
                    >
                      Ver projeto <ExternalLink className="size-3.5" />
                    </a>
                  )}
                  <WhatsAppButton
                    message={messages.similarProject(p.title)}
                    variant="metalOutline"
                    size="pill"
                    className="mt-5 w-full"
                    ariaLabel={`Quero um projeto semelhante a ${p.title}`}
                  >
                    Quero um projeto semelhante
                  </WhatsAppButton>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-h-[92vh] w-[calc(100vw-2rem)] max-w-4xl overflow-y-auto border-metal/30 bg-ink-soft p-0">
          {selected && (
            <>
              {selected.src && (
                <img
                  src={selected.src}
                  alt={`${selected.title} — ${categoryLabel(selected.category)}`}
                  width={1280}
                  height={896}
                  className={cn("aspect-[10/7] w-full object-cover", selected.is_demo && "grayscale contrast-105")}
                />
              )}
              <div className="space-y-3 p-6 sm:p-8">
                <DemoBadge demo={selected.is_demo} />
                <DialogTitle className="font-display text-2xl text-foreground">{selected.title}</DialogTitle>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-metal">{categoryLabel(selected.category)}</p>
                <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                  {selected.description}
                </DialogDescription>
                {selected.is_demo && (
                  <p className="text-xs text-muted-foreground">
                    Este é um projeto demonstrativo criado para ilustrar o tipo de trabalho que a NVX
                    desenvolve. Não representa um cliente real.
                  </p>
                )}
                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  {selected.project_url && (
                    <Button asChild variant="metalOutline" size="xl">
                      <a href={selected.project_url} target="_blank" rel="noopener noreferrer">
                        Ver projeto
                        <ExternalLink className="size-4" />
                      </a>
                    </Button>
                  )}
                  <WhatsAppButton message={messages.similarProject(selected.title)}>
                    Quero um projeto semelhante
                  </WhatsAppButton>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
