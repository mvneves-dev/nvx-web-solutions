import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useNavItems } from "@/hooks/use-nav";
import { useSiteContent } from "@/hooks/use-site-content";
import { cn } from "@/lib/utils";
import { useWhatsApp } from "@/hooks/use-site-content";
import { Logo } from "./Logo";
import { FileText } from "lucide-react";

export function Header() {
  const navItems = useNavItems();
  const { pages } = useSiteContent();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const wa = useWhatsApp();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 12);
      // Slide away while reading down, come back as soon as the visitor scrolls up.
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 320);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[translate,background-color,padding,border-color] duration-500 ease-out",
        hidden && !open && "-translate-y-full",
        scrolled ? "glass-strong border-b border-border py-2" : "bg-ink/40 py-3 backdrop-blur-sm",
      )}
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 sm:px-8 lg:flex lg:justify-between">
        <Logo className="justify-self-start" />

        <nav aria-label="Navegação principal" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  activeOptions={{ exact: item.to === "/" }}
                  className="link-sweep relative rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-metal-light"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="metal" size="pill" className="hidden sm:inline-flex">
            <Link to="/orcamento">{pages.headerCta}</Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="glass"
                size="icon"
                className="size-11 rounded-full lg:hidden"
                aria-label="Abrir menu"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86vw] max-w-sm border-l border-border bg-ink-soft p-0">
              <SheetHeader className="border-b border-border px-6 py-5 text-left">
                <SheetTitle className="font-display text-base text-foreground">Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Navegação móvel" className="px-3 py-4">
                <ul className="flex flex-col">
                  {navItems.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        activeOptions={{ exact: item.to === "/" }}
                        onClick={() => setOpen(false)}
                        className="flex min-h-12 items-center rounded-xl px-4 text-base font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground data-[status=active]:bg-accent data-[status=active]:text-metal-light"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="space-y-3 border-t border-border px-6 py-6">
                <Button asChild variant="metal" size="xl" className="w-full">
                  <Link to="/orcamento" onClick={() => setOpen(false)}>
                    <FileText className="size-4" />
                    {pages.headerCta}
                  </Link>
                </Button>
                <p className="text-center text-xs text-muted-foreground">WhatsApp {wa.display}</p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
