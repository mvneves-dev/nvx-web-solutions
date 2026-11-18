import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/reset-password")({
  head: () =>
    pageHead({
      title: "Redefinir senha | NVX Web Solutions",
      description: "Defina uma nova senha para a área administrativa.",
      path: "/reset-password",
      noindex: true,
    }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("A senha precisa ter pelo menos 8 caracteres.");
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) return setError("Link inválido ou expirado. Solicite um novo link.");
    navigate({ to: "/admin", replace: true });
  }

  return (
    <section className="flex min-h-[100svh] items-center justify-center px-5 pb-16 pt-32">
      <form onSubmit={onSubmit} noValidate className="w-full max-w-md space-y-4 rounded-3xl glass p-7 sm:p-9">
        <h1 className="text-2xl font-semibold text-foreground">Nova senha</h1>
        <div className="space-y-2">
          <Label htmlFor="new-password">Senha</Label>
          <Input id="new-password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-xl bg-ink/60" />
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" variant="metal" size="xl" className="w-full" disabled={loading}>
          {loading && <Loader2 className="size-4 animate-spin" />}
          Salvar nova senha
        </Button>
      </form>
    </section>
  );
}
