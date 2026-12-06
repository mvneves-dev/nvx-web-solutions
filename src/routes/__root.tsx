import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useRef } from "react";

import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/sonner";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { FloatingWhatsApp } from "@/components/site/FloatingWhatsApp";
import { MotionLayer } from "@/components/site/MotionLayer";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import { getSiteContent } from "@/lib/content.functions";
import { normalizeWhatsappNumber } from "@/lib/whatsapp";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-metal-gradient text-7xl font-bold">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">A página que você procura não existe ou foi movida.</p>
        <div className="mt-6">
          <Link to="/" className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  reportLovableError(error, { boundary: "tanstack_root_error_component" });
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Esta página não carregou</h1>
        <p className="mt-2 text-sm text-muted-foreground">Algo deu errado. Tente novamente ou volte para o início.</p>
        <button onClick={reset} className="mt-6 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Tentar novamente</button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  loader: () => getSiteContent(),
  head: ({ loaderData }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#000000" },
      { name: "color-scheme", content: "dark" },
      { title: loaderData?.seo.title ?? "NVX Web Solutions | Criação de Sites e Soluções Digitais" },
      ...(loaderData?.seo.description ? [{ name: "description", content: loaderData.seo.description }] : []),
      ...(loaderData?.seo.keywords ? [{ name: "keywords", content: loaderData.seo.keywords }] : []),
      { name: "author", content: loaderData?.company.name ?? "NVX Web Solutions" },
      { property: "og:site_name", content: loaderData?.company.name ?? "NVX Web Solutions" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "icon", type: "image/svg+xml", href: `${import.meta.env.BASE_URL}favicon.svg` },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@500;600;700;800&display=swap" },
    ],
    scripts: loaderData ? [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        name: loaderData.company.name,
        slogan: loaderData.company.slogan,
        description: loaderData.seo.description,
        email: loaderData.contact.email || undefined,
        telephone: `+${normalizeWhatsappNumber(loaderData.contact.whatsappNumber)}`,
        address: { "@type": "PostalAddress", addressLocality: "Brasília", addressRegion: "DF", addressCountry: "BR" },
        areaServed: [{ "@type": "City", name: "Brasília" }, { "@type": "Country", name: "Brasil" }],
        knowsAbout: loaderData.services.map((service) => service.title),
      }),
    }] : [],
  }),
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const firstPath = useRef(pathname);
  const navigated = pathname !== firstPath.current;
  if (navigated) firstPath.current = "";

  return (
    <>
      <HeadContent />
      <QueryClientProvider client={queryClient}>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">Pular para o conteúdo</a>
      <Header />
      <main id="conteudo"><div key={pathname} className={navigated ? "page-enter" : undefined}><Outlet /></div></main>
      <Footer />
      <FloatingWhatsApp />
      <Toaster position="top-center" />
      <MotionLayer />
      <SmoothScroll />
      </QueryClientProvider>
      <Scripts />
    </>
  );
}
