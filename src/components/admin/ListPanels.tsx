import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { ServiceCard } from "@/components/site/Services";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { moveId, persistOrder, useRefreshSite } from "@/lib/admin";
import { getIcon } from "@/lib/icons";
import { IconSelect, ImageField, PreviewFrame, TextField } from "./fields";

type OrderedTable = "services" | "faqs" | "testimonials";

function useRows<T extends { id: string }>(table: OrderedTable) {
  return useQuery({
    queryKey: ["admin", table],
    queryFn: async () => {
      const { data, error } = await supabase
        .from(table as "services")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as T[];
    },
  });
}

function RowShell({
  index,
  total,
  onMove,
  onEdit,
  onRemove,
  visible,
  onToggle,
  toggleLabel,
  children,
}: {
  index: number;
  total: number;
  onMove: (dir: -1 | 1) => void;
  onEdit: () => void;
  onRemove: () => void;
  visible: boolean;
  onToggle: () => void;
  toggleLabel: string;
  children: ReactNode;
}) {
  return (
    <li className="grid gap-4 rounded-2xl glass p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
      <div className="min-w-0">{children}</div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="mr-2 flex items-center gap-2 text-xs text-muted-foreground">
          <Switch checked={visible} onCheckedChange={onToggle} aria-label={toggleLabel} />
          {visible ? "Visível" : "Oculto"}
        </label>
        <Button variant="glass" size="icon" className="size-9 rounded-full" disabled={index === 0} onClick={() => onMove(-1)} aria-label="Mover para cima">
          <ArrowUp className="size-4" />
        </Button>
        <Button variant="glass" size="icon" className="size-9 rounded-full" disabled={index === total - 1} onClick={() => onMove(1)} aria-label="Mover para baixo">
          <ArrowDown className="size-4" />
        </Button>
        <Button variant="glass" size="icon" className="size-9 rounded-full" onClick={onEdit} aria-label="Editar">
          <Pencil className="size-4" />
        </Button>
        <Button variant="glass" size="icon" className="size-9 rounded-full" onClick={onRemove} aria-label="Excluir">
          <Trash2 className="size-4" />
        </Button>
      </div>
    </li>
  );
}

function PanelHeader({ text, onAdd, addLabel }: { text: string; onAdd: () => void; addLabel: string }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-muted-foreground">{text}</p>
      <Button variant="metal" size="pill" onClick={onAdd}>
        <Plus className="size-4" /> {addLabel}
      </Button>
    </div>
  );
}

function useListActions(table: OrderedTable, ids: string[]) {
  const refresh = useRefreshSite();
  const done = () => refresh(["admin", table]);
  return {
    done,
    async move(index: number, dir: -1 | 1) {
      const next = moveId(ids, index, dir);
      if (!next) return;
      if (!(await persistOrder(table, next))) toast.error("Não foi possível alterar a ordem.");
      await done();
    },
    async remove(id: string, label: string) {
      if (!window.confirm(`Excluir "${label}"? Esta ação não pode ser desfeita.`)) return;
      const { error } = await supabase.from(table as "services").delete().eq("id", id);
      if (error) return void toast.error("Não foi possível excluir.");
      toast.success("Excluído.");
      await done();
    },
  };
}

/* ---------------- Services ---------------- */

type ServiceRow = Tables<"services">;
type ServiceDraft = { id?: string; title: string; description: string; icon: string; image_url: string; active: boolean };

export function ServicesPanel() {
  const { data, isLoading, isError } = useRows<ServiceRow>("services");
  const rows = data ?? [];
  const actions = useListActions("services", rows.map((r) => r.id));
  const [draft, setDraft] = useState<ServiceDraft | null>(null);
  const [saving, setSaving] = useState(false);

  async function toggle(r: ServiceRow) {
    const { error } = await supabase.from("services").update({ active: !r.active }).eq("id", r.id);
    if (error) return void toast.error("Não foi possível atualizar.");
    await actions.done();
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (draft.title.trim().length < 2) return void toast.error("Informe o nome do serviço.");
    setSaving(true);
    const row = {
      title: draft.title.trim(),
      description: draft.description.trim(),
      icon: draft.icon,
      image_url: draft.image_url || null,
      active: draft.active,
    };
    const { error } = draft.id
      ? await supabase.from("services").update(row).eq("id", draft.id)
      : await supabase.from("services").insert({ ...row, sort_order: rows.length + 1 });
    setSaving(false);
    if (error) return void toast.error("Não foi possível salvar o serviço.");
    toast.success(draft.id ? "Serviço atualizado." : "Serviço adicionado.");
    setDraft(null);
    await actions.done();
  }

  return (
    <div>
      <PanelHeader
        text="Os serviços aparecem na página inicial, na página Serviços, no rodapé e no formulário de orçamento."
        addLabel="Novo serviço"
        onAdd={() => setDraft({ title: "", description: "", icon: "Sparkles", image_url: "", active: true })}
      />
      {isLoading && <Loader2 className="mx-auto size-6 animate-spin text-metal" />}
      {isError && <p className="text-destructive">Erro ao carregar os serviços.</p>}
      <ul className="space-y-3">
        {rows.map((r, i) => {
          const Icon = getIcon(r.icon);
          return (
            <RowShell
              key={r.id}
              index={i}
              total={rows.length}
              visible={r.active}
              toggleLabel={`Exibir ${r.title}`}
              onToggle={() => toggle(r)}
              onMove={(d) => actions.move(i, d)}
              onEdit={() => setDraft({ id: r.id, title: r.title, description: r.description, icon: r.icon, image_url: r.image_url ?? "", active: r.active })}
              onRemove={() => actions.remove(r.id, r.title)}
            >
              <div className="flex items-center gap-4">
                {r.image_url ? (
                  <img src={r.image_url} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                ) : (
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-metal/30 bg-metal/10 text-metal">
                    <Icon className="size-5" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="font-semibold">{r.title}</p>
                  <p className="line-clamp-1 text-sm text-muted-foreground">{r.description}</p>
                </div>
              </div>
            </RowShell>
          );
        })}
      </ul>

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[92vh] w-[calc(100vw-2rem)] max-w-3xl overflow-y-auto bg-ink-soft">
          <DialogHeader>
            <DialogTitle>{draft?.id ? "Editar serviço" : "Novo serviço"}</DialogTitle>
          </DialogHeader>
          {draft && (
            <form onSubmit={save} className="grid gap-6 md:grid-cols-[1fr_16rem]">
              <div className="space-y-4">
                <TextField label="Nome do serviço" value={draft.title} maxLength={120} onChange={(v) => setDraft({ ...draft, title: v })} />
                <TextField label="Descrição" value={draft.description} multiline rows={4} maxLength={600} onChange={(v) => setDraft({ ...draft, description: v })} />
                <div className="space-y-2">
                  <Label>Ícone</Label>
                  <IconSelect value={draft.icon} onChange={(v) => setDraft({ ...draft, icon: v })} />
                </div>
                <ImageField label="Imagem (opcional)" value={draft.image_url} optional onChange={(v) => setDraft({ ...draft, image_url: v })} />
                <label className="flex items-center justify-between gap-4 text-sm">
                  Exibir no site
                  <Switch checked={draft.active} onCheckedChange={(v) => setDraft({ ...draft, active: v })} />
                </label>
                <Button type="submit" variant="metal" size="xl" className="w-full" disabled={saving}>
                  {saving && <Loader2 className="size-4 animate-spin" />}
                  Salvar serviço
                </Button>
              </div>
              <PreviewFrame label="Prévia">
                <ServiceCard preview service={{ id: "preview", title: draft.title || "Nome do serviço", description: draft.description, icon: draft.icon, image_url: draft.image_url || null }} />
              </PreviewFrame>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------------- FAQ ---------------- */

type FaqRow = Tables<"faqs">;
type FaqDraft = { id?: string; question: string; answer: string; published: boolean };

export function FaqPanel() {
  const { data, isLoading, isError } = useRows<FaqRow>("faqs");
  const rows = data ?? [];
  const actions = useListActions("faqs", rows.map((r) => r.id));
  const [draft, setDraft] = useState<FaqDraft | null>(null);
  const [saving, setSaving] = useState(false);

  async function toggle(r: FaqRow) {
    const { error } = await supabase.from("faqs").update({ published: !r.published }).eq("id", r.id);
    if (error) return void toast.error("Não foi possível atualizar.");
    await actions.done();
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (draft.question.trim().length < 5) return void toast.error("A pergunta precisa ter pelo menos 5 caracteres.");
    if (draft.answer.trim().length < 5) return void toast.error("A resposta precisa ter pelo menos 5 caracteres.");
    setSaving(true);
    const row = { question: draft.question.trim(), answer: draft.answer.trim(), published: draft.published };
    const { error } = draft.id
      ? await supabase.from("faqs").update(row).eq("id", draft.id)
      : await supabase.from("faqs").insert({ ...row, sort_order: rows.length + 1 });
    setSaving(false);
    if (error) return void toast.error("Não foi possível salvar a pergunta.");
    toast.success(draft.id ? "Pergunta atualizada." : "Pergunta adicionada.");
    setDraft(null);
    await actions.done();
  }

  return (
    <div>
      <PanelHeader
        text="Perguntas exibidas na página inicial, em Como funciona e em Contato."
        addLabel="Nova pergunta"
        onAdd={() => setDraft({ question: "", answer: "", published: true })}
      />
      {isLoading && <Loader2 className="mx-auto size-6 animate-spin text-metal" />}
      {isError && <p className="text-destructive">Erro ao carregar as perguntas.</p>}
      <ul className="space-y-3">
        {rows.map((r, i) => (
          <RowShell
            key={r.id}
            index={i}
            total={rows.length}
            visible={r.published}
            toggleLabel="Exibir pergunta"
            onToggle={() => toggle(r)}
            onMove={(d) => actions.move(i, d)}
            onEdit={() => setDraft({ id: r.id, question: r.question, answer: r.answer, published: r.published })}
            onRemove={() => actions.remove(r.id, r.question)}
          >
            <p className="font-semibold">{r.question}</p>
            <p className="line-clamp-2 text-sm text-muted-foreground">{r.answer}</p>
          </RowShell>
        ))}
      </ul>

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[92vh] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto bg-ink-soft">
          <DialogHeader>
            <DialogTitle>{draft?.id ? "Editar pergunta" : "Nova pergunta"}</DialogTitle>
          </DialogHeader>
          {draft && (
            <form onSubmit={save} className="space-y-4">
              <TextField label="Pergunta" value={draft.question} maxLength={300} onChange={(v) => setDraft({ ...draft, question: v })} />
              <TextField label="Resposta" value={draft.answer} multiline rows={6} maxLength={2000} onChange={(v) => setDraft({ ...draft, answer: v })} />
              <label className="flex items-center justify-between gap-4 text-sm">
                Exibir no site
                <Switch checked={draft.published} onCheckedChange={(v) => setDraft({ ...draft, published: v })} />
              </label>
              <Button type="submit" variant="metal" size="xl" className="w-full" disabled={saving}>
                {saving && <Loader2 className="size-4 animate-spin" />}
                Salvar pergunta
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------------- Testimonials ---------------- */

type TestimonialRow = Tables<"testimonials">;
type TestimonialDraft = { id?: string; name: string; company: string; text: string; published: boolean };

export function TestimonialsPanel() {
  const { data, isLoading, isError } = useRows<TestimonialRow>("testimonials");
  const rows = data ?? [];
  const actions = useListActions("testimonials", rows.map((r) => r.id));
  const [draft, setDraft] = useState<TestimonialDraft | null>(null);
  const [saving, setSaving] = useState(false);

  async function toggle(r: TestimonialRow) {
    const { error } = await supabase.from("testimonials").update({ published: !r.published }).eq("id", r.id);
    if (error) return void toast.error("Não foi possível atualizar.");
    await actions.done();
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (draft.name.trim().length < 2) return void toast.error("Informe o nome do cliente.");
    if (draft.text.trim().length < 10) return void toast.error("O depoimento precisa ter pelo menos 10 caracteres.");
    setSaving(true);
    const row = { name: draft.name.trim(), company: draft.company.trim() || null, text: draft.text.trim(), published: draft.published };
    const { error } = draft.id
      ? await supabase.from("testimonials").update(row).eq("id", draft.id)
      : await supabase.from("testimonials").insert({ ...row, sort_order: rows.length + 1 });
    setSaving(false);
    if (error) return void toast.error("Não foi possível salvar o depoimento.");
    toast.success(draft.id ? "Depoimento atualizado." : "Depoimento adicionado.");
    setDraft(null);
    await actions.done();
  }

  return (
    <div>
      <PanelHeader
        text="Publique apenas depoimentos reais, com autorização do cliente. Sem depoimentos, o site mostra o aviso “Em breve”."
        addLabel="Novo depoimento"
        onAdd={() => setDraft({ name: "", company: "", text: "", published: true })}
      />
      {isLoading && <Loader2 className="mx-auto size-6 animate-spin text-metal" />}
      {isError && <p className="text-destructive">Erro ao carregar os depoimentos.</p>}
      {!isLoading && rows.length === 0 && <p className="text-muted-foreground">Nenhum depoimento cadastrado ainda.</p>}
      <ul className="space-y-3">
        {rows.map((r, i) => (
          <RowShell
            key={r.id}
            index={i}
            total={rows.length}
            visible={r.published}
            toggleLabel="Exibir depoimento"
            onToggle={() => toggle(r)}
            onMove={(d) => actions.move(i, d)}
            onEdit={() => setDraft({ id: r.id, name: r.name, company: r.company ?? "", text: r.text, published: r.published })}
            onRemove={() => actions.remove(r.id, r.name)}
          >
            <p className="font-semibold">
              {r.name}
              {r.company && <span className="text-muted-foreground"> · {r.company}</span>}
            </p>
            <p className="line-clamp-2 text-sm text-muted-foreground">{r.text}</p>
          </RowShell>
        ))}
      </ul>

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[92vh] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto bg-ink-soft">
          <DialogHeader>
            <DialogTitle>{draft?.id ? "Editar depoimento" : "Novo depoimento"}</DialogTitle>
          </DialogHeader>
          {draft && (
            <form onSubmit={save} className="space-y-4">
              <TextField label="Nome do cliente" value={draft.name} maxLength={100} onChange={(v) => setDraft({ ...draft, name: v })} />
              <TextField label="Empresa (opcional)" value={draft.company} maxLength={120} onChange={(v) => setDraft({ ...draft, company: v })} />
              <TextField label="Depoimento" value={draft.text} multiline rows={5} maxLength={1000} onChange={(v) => setDraft({ ...draft, text: v })} />
              <label className="flex items-center justify-between gap-4 text-sm">
                Exibir no site
                <Switch checked={draft.published} onCheckedChange={(v) => setDraft({ ...draft, published: v })} />
              </label>
              <Button type="submit" variant="metal" size="xl" className="w-full" disabled={saving}>
                {saving && <Loader2 className="size-4 animate-spin" />}
                Salvar depoimento
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
