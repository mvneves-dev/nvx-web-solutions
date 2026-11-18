import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2, LockKeyhole } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { redirect?: string | undefined } => ({
    redirect: typeof search["redirect"] === "string" ? search["redirect"] : undefined,
  }),
  head: () =>
    pageHead({
      title: "Área administrativa | NVX Web Solutions",
      description: "Acesso restrito à administração do site da NVX Web Solutions.",
      path: "/auth",
      noindex: true,
    }),
  component: AuthPage,
});

const credsSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
});

type Mode = "signin" | "signup" | "forgot";

function safePath(p: string | undefined) {
  if (!p) return "/admin";
  try {
    const url = new URL(p, window.location.origin);
    if (url.origin !== window.location.origin) return "/admin";
    return url.pathname + url.search;
  } catch {
    return "/admin";
  }
}

function AuthPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: safePath(search.redirect), replace: true });
    });
  }, [navigate, search.redirect]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (mode === "forgot") {
      const parsed = z.string().trim().email().safeParse(email);
      if (!parsed.success) return setError("Informe um e-mail válido.");
      setLoading(true);
      const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      setLoading(false);
      if (error) return setError("Não foi possível enviar o e-mail. Tente novamente.");
      return setNotice("Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.");
    }

    const parsed = credsSchema.safeParse({ email, password });
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Dados inválidos.");
    setLoading(true);

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword(parsed.data);
      setLoading(false);
      if (error) return setError("E-mail ou senha incorretos, ou e-mail ainda não confirmado.");
      navigate({ to: safePath(search.redirect), replace: true });
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      ...parsed.data,
      options: { emailRedirectTo: `${window.location.origin}/auth` },
    });
    setLoading(false);
    if (error) return setError(error.message);
    if (!data.session) {
      setNotice("Conta criada. Confirme seu e-mail pelo link enviado e depois faça login.");
      setMode("signin");
    }
  }

  const titles: Record<Mode, string> = {
    signin: "Entrar na área administrativa",
    signup: "Criar acesso",
    forgot: "Recuperar senha",
  };

  return (
    <section className="relative flex min-h-[100svh] items-center justify-center px-5 pb-16 pt-32">
      <div className="absolute inset-0 grid-lines" aria-hidden="true" />
      <div className="relative w-full max-w-md rounded-3xl glass p-7 sm:p-9">
        <span className="grid size-12 place-items-center rounded-xl border border-metal/30 bg-metal/10 text-metal">
          <LockKeyhole className="size-5" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold text-foreground">{titles[mode]}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Acesso restrito à equipe da NVX Web Solutions.</p>

        <form onSubmit={onSubmit} noValidate className="mt-7 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl bg-ink/60" />
          </div>
          {mode !== "forgot" && (
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 rounded-xl bg-ink/60"
              />
            </div>
          )}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {notice && <p role="status" className="text-sm text-success">{notice}</p>}
          <Button type="submit" variant="metal" size="xl" className="w-full" disabled={loading}>
            {loading && <Loader2 className="size-4 animate-spin" />}
            {mode === "signin" ? "Entrar" : mode === "signup" ? "Criar acesso" : "Enviar link"}
          </Button>
        </form>

        <div className="mt-6 flex flex-col gap-2 text-center text-sm">
          {mode !== "signin" && (
            <button type="button" className="text-muted-foreground hover:text-metal-light" onClick={() => setMode("signin")}>
              Já tenho acesso — entrar
            </button>
          )}
          {mode === "signin" && (
            <>
              <button type="button" className="text-muted-foreground hover:text-metal-light" onClick={() => setMode("forgot")}>
                Esqueci minha senha
              </button>
              <button type="button" className="text-muted-foreground hover:text-metal-light" onClick={() => setMode("signup")}>
                Primeiro acesso? Criar conta
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
