import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { whatsappUrlTo } from "@/lib/whatsapp";

const statusLabels: Record<string, string> = {
  novo: "Novo",
  em_contato: "Em contato",
  concluido: "Concluído",
};

export function RequestsPanel() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "requests"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_submissions")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from("contact_submissions").update({ status }).eq("id", id);
    if (error) return void toast.error("Não foi possível atualizar o status.");
    toast.success("Status atualizado.");
    queryClient.invalidateQueries({ queryKey: ["admin", "requests"] });
  }

  async function remove(id: string) {
    if (!window.confirm("Excluir esta solicitação?")) return;
    const { error } = await supabase.from("contact_submissions").delete().eq("id", id);
    if (error) return void toast.error("Não foi possível excluir.");
    toast.success("Solicitação excluída.");
    queryClient.invalidateQueries({ queryKey: ["admin", "requests"] });
  }

  if (isLoading) return <Loader2 className="mx-auto size-6 animate-spin text-metal" />;
  if (isError) return <p className="text-destructive">Erro ao carregar as solicitações.</p>;
  if (!data?.length) return <p className="text-muted-foreground">Nenhuma solicitação recebida ainda.</p>;

  return (
    <div>
      <p className="mb-6 text-sm text-muted-foreground">
        Cópia de cada pedido feito pelo formulário de orçamento (o cliente também envia a mensagem pelo WhatsApp).
      </p>
      <ul className="space-y-4">
        {data.map((r) => (
          <li key={r.id} className="rounded-2xl glass p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <p className="text-lg font-semibold">
                  {r.name}
                  {r.company && <span className="text-muted-foreground"> · {r.company}</span>}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {new Date(r.created_at).toLocaleString("pt-BR")} · {r.service}
                  {r.budget && <> · Orçamento: {r.budget}</>}
                </p>
                <p className="mt-3 whitespace-pre-line text-sm text-foreground/90">{r.message}</p>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <a
                    className="text-metal-light hover:underline"
                    href={whatsappUrlTo(r.whatsapp, `Olá, ${r.name}! Aqui é o Vinícius, da NVX Web Solutions. Recebi sua solicitação pelo site.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {r.whatsapp}
                  </a>
                  <a className="break-all text-metal-light hover:underline" href={`mailto:${r.email}`}>
                    {r.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Select value={r.status} onValueChange={(v) => updateStatus(r.id, v)}>
                  <SelectTrigger className="h-10 w-40 rounded-full" aria-label="Status da solicitação">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(statusLabels).map(([v, l]) => (
                      <SelectItem key={v} value={v}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="glass" size="icon" className="size-10 rounded-full" onClick={() => remove(r.id)} aria-label="Excluir solicitação">
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
