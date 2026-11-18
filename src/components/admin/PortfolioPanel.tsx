import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { moveId, persistOrder, useRefreshSite } from "@/lib/admin";
import { imageExtension, MAX_IMAGE_BYTES, ACCEPTED_IMAGES } from "@/lib/media";
import { PORTFOLIO_BUCKET, withAdminImageUrls, type PortfolioProject } from "@/lib/portfolio";
import { categoryLabel, portfolioCategories } from "@/lib/site";

interface Draft {
  id?: string;
  title: string;
  category: string;
  description: string;
  is_demo: boolean;
  published: boolean;
  sort_order: number;
  image_url: string | null;
  image_path: string | null;
  project_url: string;
}

const emptyDraft: Draft = {
  title: "",
  category: "institucional",
  description: "",
  is_demo: false,
  published: true,
  sort_order: 0,
  image_url: null,
  image_path: null,
  project_url: "",
};

export function PortfolioPanel() {
  const refreshSite = useRefreshSite();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["admin", "portfolio"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("portfolio_projects")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return withAdminImageUrls(data ?? []);
    },
  });

  function refresh() {
    void refreshSite(["admin", "portfolio"], ["portfolio", "public"]);
  }

  async function move(index: number, dir: -1 | 1) {
    const next = moveId((data ?? []).map((p) => p.id), index, dir);
    if (!next) return;
    if (!(await persistOrder("portfolio_projects", next))) toast.error("Não foi possível alterar a ordem.");
    refresh();
  }

  function edit(p: PortfolioProject) {
    setFile(null);
    setDraft({
      id: p.id,
      title: p.title,
      category: p.category,
      description: p.description,
      is_demo: p.is_demo,
      published: p.published,
      sort_order: p.sort_order,
      image_url: p.image_url,
      image_path: p.image_path,
      project_url: p.project_url ?? "",
    });
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    if (draft.title.trim().length < 2) { toast.error("Informe o título do projeto."); return; }
    if (!file && !draft.image_path && !draft.image_url) { toast.error("Envie uma imagem."); return; }
    if (file && file.size > MAX_IMAGE_BYTES) { toast.error("A imagem deve ter no máximo 5 MB."); return; }
    if (file && !imageExtension(file)) { toast.error("Envie uma imagem PNG, JPG, WEBP, GIF ou AVIF."); return; }
    const projectUrl = draft.project_url.trim();
    if (projectUrl && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(projectUrl)) { toast.error("O link do projeto precisa começar com https://"); return; }

    setSaving(true);
    let image_path = draft.image_path;
    if (file) {
      const ext = imageExtension(file) ?? "jpg";
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(PORTFOLIO_BUCKET).upload(path, file, {
        contentType: file.type,
      });
      if (upErr) {
        setSaving(false);
        toast.error("Falha no envio da imagem.");
        return;
      }
      image_path = path;
    }

    const row = {
      title: draft.title.trim(),
      category: draft.category,
      description: draft.description.trim(),
      is_demo: draft.is_demo,
      published: draft.published,
      sort_order: draft.sort_order,
      image_path,
      image_url: file ? null : draft.image_url,
      project_url: projectUrl || null,
    };

    const { error } = draft.id
      ? await supabase.from("portfolio_projects").update(row).eq("id", draft.id)
      : await supabase.from("portfolio_projects").insert(row);
    setSaving(false);
    if (error) { toast.error("Não foi possível salvar o projeto."); return; }
    toast.success(draft.id ? "Projeto atualizado." : "Projeto adicionado.");
    setDraft(null);
    refresh();
  }

  async function remove(p: PortfolioProject) {
    if (!window.confirm(`Excluir o projeto "${p.title}"?`)) return;
    const { error } = await supabase.from("portfolio_projects").delete().eq("id", p.id);
    if (error) { toast.error("Não foi possível excluir."); return; }
    if (p.image_path) await supabase.storage.from(PORTFOLIO_BUCKET).remove([p.image_path]);
    toast.success("Projeto excluído.");
    refresh();
  }

  async function togglePublished(p: PortfolioProject) {
    const { error } = await supabase.from("portfolio_projects").update({ published: !p.published }).eq("id", p.id);
    if (error) { toast.error("Não foi possível atualizar."); return; }
    refresh();
  }

  return (
    <div>
      <div className="mb-6 flex justify-end">
        <Button variant="metal" size="pill" onClick={() => { setFile(null); setDraft({ ...emptyDraft }); }}>
          <Plus className="size-4" /> Novo projeto
        </Button>
      </div>

      {isLoading && <Loader2 className="mx-auto size-6 animate-spin text-metal" />}
      {isError && <p className="text-destructive">Erro ao carregar o portfólio.</p>}

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((p, i) => (
          <li key={p.id} className="overflow-hidden rounded-2xl glass">
            {p.src && <img src={p.src} alt={p.title} className="aspect-[10/7] w-full object-cover" loading="lazy" />}
            <div className="space-y-3 p-4">
              <div className="flex flex-wrap gap-2 text-[0.65rem] font-bold uppercase tracking-wider">
                <span className="rounded-full bg-muted px-2 py-1 text-muted-foreground">{categoryLabel(p.category)}</span>
                {p.is_demo && <span className="rounded-full bg-metal/15 px-2 py-1 text-metal-light">Demonstração</span>}
                {!p.published && <span className="rounded-full bg-destructive/20 px-2 py-1 text-destructive">Oculto</span>}
              </div>
              <p className="font-semibold">{p.title}</p>
              {p.project_url && (
                <a href={p.project_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-metal-light hover:underline">
                  Ver projeto <ExternalLink className="size-3" />
                </a>
              )}
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Switch checked={p.published} onCheckedChange={() => togglePublished(p)} aria-label="Publicado" />
                  Publicado
                </label>
                <div className="flex gap-1.5">
                  <Button variant="glass" size="icon" className="size-9 rounded-full" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Mover para cima">
                    <ArrowUp className="size-4" />
                  </Button>
                  <Button variant="glass" size="icon" className="size-9 rounded-full" disabled={i === (data?.length ?? 0) - 1} onClick={() => move(i, 1)} aria-label="Mover para baixo">
                    <ArrowDown className="size-4" />
                  </Button>
                  <Button variant="glass" size="icon" className="size-9 rounded-full" onClick={() => edit(p)} aria-label={`Editar ${p.title}`}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button variant="glass" size="icon" className="size-9 rounded-full" onClick={() => remove(p)} aria-label={`Excluir ${p.title}`}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[92vh] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto bg-ink-soft">
          <DialogHeader>
            <DialogTitle>{draft?.id ? "Editar projeto" : "Novo projeto"}</DialogTitle>
          </DialogHeader>
          {draft && (
            <form onSubmit={save} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="p-title">Título</Label>
                <Input id="p-title" value={draft.title} maxLength={120} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select value={draft.category} onValueChange={(v) => setDraft({ ...draft, category: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {portfolioCategories.map((c) => (
                      <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-desc">Descrição</Label>
                <Textarea id="p-desc" rows={4} maxLength={600} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-image">Imagem {draft.id && "(deixe em branco para manter a atual)"}</Label>
                <Input id="p-image" type="file" accept={ACCEPTED_IMAGES} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                {(file || draft.image_url || draft.image_path) && (
                  <img
                    src={file ? URL.createObjectURL(file) : (data?.find((p) => p.id === draft.id)?.src ?? draft.image_url ?? "")}
                    alt="Prévia da imagem do projeto"
                    className="mt-2 aspect-[10/7] w-full rounded-xl object-cover"
                  />
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-url">Link do projeto (opcional)</Label>
                <Input id="p-url" type="url" placeholder="https://" value={draft.project_url} maxLength={500} onChange={(e) => setDraft({ ...draft, project_url: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="p-order">Ordem de exibição</Label>
                <Input id="p-order" type="number" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) || 0 })} />
              </div>
              <label className="flex items-center justify-between gap-4 text-sm">
                Marcar como demonstração / projeto conceitual
                <Switch checked={draft.is_demo} onCheckedChange={(v) => setDraft({ ...draft, is_demo: v })} />
              </label>
              <label className="flex items-center justify-between gap-4 text-sm">
                Publicado no site
                <Switch checked={draft.published} onCheckedChange={(v) => setDraft({ ...draft, published: v })} />
              </label>
              <Button type="submit" variant="metal" size="xl" className="w-full" disabled={saving}>
                {saving && <Loader2 className="size-4 animate-spin" />}
                Salvar projeto
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
