import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ExternalLink, Loader2, MessageCircleMore } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSiteContent, useWhatsApp } from "@/hooks/use-site-content";
import { supabase } from "@/integrations/supabase/client";
import { buildQuoteMessage, formatPhone, quoteSchema, type QuoteValues } from "@/lib/quote";
import { WhatsAppIcon } from "./WhatsAppIcon";

const OTHER_SERVICE = "Outro / ainda não sei";
const fieldClass =
  "h-12 rounded-xl border-input bg-ink/60 text-base text-foreground placeholder:text-muted-foreground/70 focus-visible:border-metal/60 focus-visible:ring-metal/40 sm:text-sm";

type Status = { kind: "idle" } | { kind: "opened"; url: string; message: string; popupBlocked: boolean };

export function QuoteForm({ initialService, initialDescription }: { initialService?: string | undefined; initialDescription?: string | undefined }) {
  const { services, quote } = useSiteContent();
  const wa = useWhatsApp();
  const serviceOptions = [...services.map((s) => s.title), OTHER_SERVICE];
  const budgetOptions = quote.budgetOptions.filter((o) => o.trim());
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [checking, setChecking] = useState(false);

  const form = useForm<QuoteValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: {
      name: "",
      company: "",
      whatsapp: "",
      email: "",
      service: initialService && serviceOptions.includes(initialService) ? initialService : "",
      description: initialDescription ?? "",
      budget: "",
    },
    mode: "onTouched",
  });

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const parsed = quoteSchema.safeParse(form.getValues());
    if (!parsed.success) {
      setChecking(true);
      void form.trigger(undefined, { shouldFocus: true }).finally(() => setChecking(false));
      return;
    }
    const values = parsed.data;
    const message = buildQuoteMessage(quote.template, values);
    const url = wa.url(message);

    // Keep a copy of the request for the admin panel (does not block opening WhatsApp).
    void supabase.from("contact_submissions").insert({
      name: values.name,
      company: values.company || null,
      whatsapp: values.whatsapp,
      email: values.email,
      service: values.service,
      message: values.description,
      budget: values.budget || null,
    }).then(({ error }) => {
      if (error) console.warn("Quote copy not saved", error.message);
    });

    // Opened synchronously inside the click so phones and browsers don't block it.
    const win = window.open(url, "_blank");
    if (win) {
      try {
        win.opener = null;
      } catch {
        /* ignore */
      }
    }
    setStatus({ kind: "opened", url, message, popupBlocked: !win });
  }

  if (status.kind === "opened") {
    return (
      <div role="status" className="flex flex-col items-center rounded-3xl glass p-8 text-center sm:p-10">
        <span className="grid size-16 place-items-center rounded-full bg-metal/15 text-metal">
          <MessageCircleMore className="size-8" />
        </span>
        <h3 className="mt-6 text-2xl font-semibold text-foreground">
          {status.popupBlocked ? "Falta só abrir o WhatsApp" : "Sua mensagem está pronta no WhatsApp"}
        </h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {status.popupBlocked
            ? "Seu navegador não abriu o WhatsApp automaticamente. Toque no botão abaixo para abrir a conversa com a mensagem pronta."
            : "Para concluir, confira a mensagem e toque em enviar na conversa do WhatsApp. Se a janela não abriu, use o botão abaixo."}
        </p>
        <Button asChild variant="metal" size="xl" className="mt-7">
          <a href={status.url} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-4" />
            Abrir conversa no WhatsApp
          </a>
        </Button>
        <details className="mt-6 w-full max-w-md text-left">
          <summary className="cursor-pointer text-center text-sm text-muted-foreground hover:text-metal-light">
            Ver a mensagem gerada
          </summary>
          <pre className="mt-3 whitespace-pre-wrap rounded-2xl border border-border bg-ink/60 p-4 font-sans text-xs leading-relaxed text-foreground/90">
            {status.message}
          </pre>
        </details>
        <button
          type="button"
          onClick={() => {
            form.reset();
            setStatus({ kind: "idle" });
          }}
          className="mt-5 text-sm text-muted-foreground underline-offset-4 hover:text-metal-light hover:underline"
        >
          Fazer uma nova solicitação
        </button>
        <button
          type="button"
          onClick={() => setStatus({ kind: "idle" })}
          className="mt-2 text-sm text-muted-foreground underline-offset-4 hover:text-metal-light hover:underline"
        >
          Voltar e editar os dados
        </button>
      </div>
    );
  }

  const errorCount = Object.keys(form.formState.errors).length;

  return (
    <Form {...form}>
      <form onSubmit={onSubmit} noValidate className="rounded-3xl glass p-6 sm:p-8" aria-label="Formulário de solicitação de orçamento">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{quote.nameLabel} *</FormLabel>
                <FormControl>
                  <Input autoComplete="name" placeholder={quote.namePlaceholder} className={fieldClass} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{quote.companyLabel} *</FormLabel>
                <FormControl>
                  <Input autoComplete="organization" placeholder={quote.companyPlaceholder} className={fieldClass} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="whatsapp"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{quote.whatsappLabel} *</FormLabel>
                <FormControl>
                  <Input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder={quote.whatsappPlaceholder}
                    className={fieldClass}
                    {...field}
                    onChange={(e) => field.onChange(formatPhone(e.target.value))}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{quote.emailLabel} *</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder={quote.emailPlaceholder} className={fieldClass} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="service"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{quote.serviceLabel} *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className={fieldClass} onBlur={field.onBlur}>
                      <SelectValue placeholder={quote.servicePlaceholder} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="border-border bg-popover">
                    {serviceOptions.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="budget"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{quote.budgetLabel}</FormLabel>
                <Select onValueChange={(v) => field.onChange(v === "__none" ? "" : v)} value={field.value}>
                  <FormControl>
                    <SelectTrigger className={fieldClass} onBlur={field.onBlur}>
                      <SelectValue placeholder={quote.budgetPlaceholder} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="border-border bg-popover">
                    <SelectItem value="__none">Não informar</SelectItem>
                    {budgetOptions.map((o) => (
                      <SelectItem key={o} value={o}>
                        {o}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="sm:col-span-2">
                <FormLabel>{quote.descriptionLabel} *</FormLabel>
                <FormControl>
                  <Textarea
                    rows={5}
                    placeholder={quote.descriptionPlaceholder}
                    className="min-h-32 rounded-xl border-input bg-ink/60 text-base text-foreground placeholder:text-muted-foreground/70 focus-visible:border-metal/60 focus-visible:ring-metal/40 sm:text-sm"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {errorCount > 0 && (
          <div role="alert" className="mt-6 flex gap-3 rounded-2xl border border-destructive/40 bg-destructive/10 p-4 text-sm">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
            <p className="text-foreground">Confira os campos destacados antes de enviar.</p>
          </div>
        )}

        <div className="mt-7 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {quote.privacyNote}
            <ExternalLink className="hidden size-3 sm:inline" aria-hidden="true" />
          </p>
          <Button type="submit" variant="metal" size="xl" disabled={checking} className="w-full sm:w-auto">
            {checking ? <Loader2 className="size-4 animate-spin" /> : <WhatsAppIcon className="size-4" />}
            {quote.submitLabel}
          </Button>
        </div>
      </form>
    </Form>
  );
}
