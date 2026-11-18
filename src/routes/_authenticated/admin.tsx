import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ExternalLink, Loader2, LogOut, ShieldAlert } from "lucide-react";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () =>
    pageHead({
      title: "Painel administrativo | NVX Web Solutions",
      description: "Gerencie o conteúdo do site, o portfólio e as solicitações de orçamento.",
      path: "/admin",
      noindex: true,
    }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const roleQuery = useQuery({
    queryKey: ["admin-role", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (error) throw error;
      return !!data;
    },
  });

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <section className="mx-auto min-h-[100svh] w-full max-w-6xl px-4 pb-24 pt-28 sm:px-8 sm:pt-32">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-metal">Área administrativa</p>
          <h1 className="mt-2 truncate text-2xl font-semibold sm:text-3xl">Painel NVX</h1>
          <p className="mt-1 truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button asChild variant="glass" size="pill" className="hidden sm:inline-flex">
            <Link to="/" target="_blank">
              <ExternalLink className="size-4" /> Ver site
            </Link>
          </Button>
          <Button variant="glass" size="pill" onClick={signOut}>
            <LogOut className="size-4" /> Sair
          </Button>
        </div>
      </div>

      {roleQuery.isLoading && (
        <div className="mt-16 flex justify-center">
          <Loader2 className="size-6 animate-spin text-metal" />
        </div>
      )}

      {roleQuery.data === false && (
        <div className="mt-12 rounded-3xl glass p-8 text-center">
          <ShieldAlert className="mx-auto size-8 text-metal" />
          <p className="mt-4 font-semibold">Sua conta não tem permissão de administrador.</p>
          <p className="mt-2 text-sm text-muted-foreground">
            O acesso administrativo é liberado apenas para o e-mail responsável pela NVX, depois que ele é confirmado.
          </p>
        </div>
      )}

      {roleQuery.data === true && <AdminTabs />}
    </section>
  );
}
