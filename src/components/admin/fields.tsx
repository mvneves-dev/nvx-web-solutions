import { useRouter } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Plus, RotateCcw, Trash2, Undo2 } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSiteContent } from "@/hooks/use-site-content";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { defaultSettings, type CmsLink, type Feature, type PageIntro, type Plan, type SettingsKey, type SiteSettings, type TextItem } from "@/lib/content";
import { iconOptions } from "@/lib/icons";
import { ACCEPTED_IMAGES, uploadSiteImage } from "@/lib/media";
import { internalPages } from "@/lib/site";
import { cn } from "@/lib/utils";

/** Local draft of one settings section; saving writes it to the database and refreshes the site. */
export function useSettingsEditor<K extends SettingsKey>(key: K) {
  const content = useSiteContent();
  const router = useRouter();
  const [draft, setDraft] = useState<SiteSettings[K]>(() => structuredClone(content[key]));
  const [saved, setSaved] = useState(() => JSON.stringify(content[key]));
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== saved;

  async function save(): Promise<boolean> {
    setSaving(true);
    const { error } = await supabase
      .from("site_settings")
      .upsert({ key, value: draft as unknown as Json }, { onConflict: "key" });
    setSaving(false);
    if (error) {
      toast.error("Não foi possível salvar. Verifique sua conexão e tente novamente.");
      return false;
    }
    setSaved(JSON.stringify(draft));
    toast.success("Alterações salvas. O site já foi atualizado.");
    await router.invalidate();
    return true;
  }

  function set<F extends keyof SiteSettings[K]>(field: F, value: SiteSettings[K][F]) {
    setDraft((d) => ({ ...d, [field]: value }));
  }

  return {
    draft,
    set,
    dirty,
    saving,
    save,
    discard: () => setDraft(JSON.parse(saved) as SiteSettings[K]),
    restoreDefaults: () => setDraft(structuredClone(defaultSettings[key])),
  };
}

export function AdminCard({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-3xl glass p-5 sm:p-7", className)}>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

export function TextField({
  label,
  value,
  onChange,
  multiline,
  rows = 3,
  hint,
  maxLength = 300,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  maxLength?: number;
  placeholder?: string;
  type?: string;
}) {
  const id = useId();
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {multiline ? (
        <Textarea id={id} rows={rows} value={value} maxLength={maxLength} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <Input id={id} type={type} value={value} maxLength={maxLength} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export const HIGHLIGHT_HINT = "Coloque palavras entre *asteriscos* para destacá-las em prateado.";

export function ImageField({
  label,
  value,
  onChange,
  defaultValue,
  hint,
  optional,
  previewClassName,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  defaultValue?: string;
  hint?: string;
  optional?: boolean;
  previewClassName?: string;
}) {
  const id = useId();
  const [uploading, setUploading] = useState(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      onChange(await uploadSiteImage(file));
      toast.success("Imagem enviada. Confira a prévia e clique em salvar.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha no envio da imagem.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <Label htmlFor={id}>{label}</Label>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,14rem)_1fr] sm:items-center">
        <div className="grid min-h-28 place-items-center overflow-hidden rounded-2xl border border-border bg-ink p-2">
          {value ? (
            <img src={value} alt={`Prévia: ${label}`} className={cn("max-h-40 w-auto object-contain", previewClassName)} />
          ) : (
            <span className="text-xs text-muted-foreground">Sem imagem</span>
          )}
        </div>
        <div className="space-y-2">
          <label
            htmlFor={id}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-metal/40 px-4 text-sm font-semibold text-metal-light transition-colors hover:bg-metal hover:text-primary-foreground"
          >
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
            {uploading ? "Enviando..." : "Trocar imagem"}
          </label>
          <input
            id={id}
            type="file"
            accept={ACCEPTED_IMAGES}
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <div className="flex flex-wrap gap-2">
            {defaultValue && value !== defaultValue && (
              <Button type="button" variant="glass" size="sm" className="rounded-full" onClick={() => onChange(defaultValue)}>
                <RotateCcw className="size-3.5" /> Imagem original
              </Button>
            )}
            {optional && value && (
              <Button type="button" variant="glass" size="sm" className="rounded-full" onClick={() => onChange("")}>
                <Trash2 className="size-3.5" /> Remover imagem
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">{hint ?? "PNG, JPG, WEBP, GIF, AVIF ou ICO, até 5 MB."}</p>
        </div>
      </div>
    </div>
  );
}

const EXTERNAL = "__external";

export function LinkField({ label, value, onChange }: { label: string; value: CmsLink; onChange: (v: CmsLink) => void }) {
  const id = useId();
  const isInternal = internalPages.some((p) => p.to === value.href);
  const mode = isInternal ? value.href : value.href === "whatsapp" ? "whatsapp" : EXTERNAL;
  return (
    <fieldset className="space-y-3 rounded-2xl border border-border p-4">
      <legend className="px-1 text-sm font-medium">{label}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={`${id}-label`}>Texto do botão</Label>
          <Input id={`${id}-label`} value={value.label} maxLength={60} onChange={(e) => onChange({ ...value, label: e.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>Destino</Label>
          <Select value={mode} onValueChange={(v) => onChange({ ...value, href: v === EXTERNAL ? "https://" : v })}>
            <SelectTrigger aria-label={`Destino: ${label}`}><SelectValue /></SelectTrigger>
            <SelectContent>
              {internalPages.map((p) => (
                <SelectItem key={p.to} value={p.to}>Página: {p.label}</SelectItem>
              ))}
              <SelectItem value="whatsapp">Abrir o WhatsApp</SelectItem>
              <SelectItem value={EXTERNAL}>Link externo</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      {mode === EXTERNAL && (
        <div className="space-y-2">
          <Label htmlFor={`${id}-url`}>Endereço do link (https://...)</Label>
          <Input id={`${id}-url`} value={value.href} maxLength={300} onChange={(e) => onChange({ ...value, href: e.target.value.trim() })} />
        </div>
      )}
      <p className="text-xs text-muted-foreground">Deixe o texto vazio para esconder o botão.</p>
    </fieldset>
  );
}

function RowControls({ index, total, onMove, onRemove }: { index: number; total: number; onMove: (dir: -1 | 1) => void; onRemove: () => void }) {
  return (
    <div className="flex shrink-0 gap-1">
      <Button type="button" variant="glass" size="icon" className="size-8 rounded-full" disabled={index === 0} onClick={() => onMove(-1)} aria-label="Mover para cima">
        <ArrowUp className="size-3.5" />
      </Button>
      <Button type="button" variant="glass" size="icon" className="size-8 rounded-full" disabled={index === total - 1} onClick={() => onMove(1)} aria-label="Mover para baixo">
        <ArrowDown className="size-3.5" />
      </Button>
      <Button type="button" variant="glass" size="icon" className="size-8 rounded-full" onClick={onRemove} aria-label="Remover item">
        <Trash2 className="size-3.5" />
      </Button>
    </div>
  );
}

function moveItem<T>(list: T[], index: number, dir: -1 | 1): T[] {
  const target = index + dir;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(index, 1);
  if (item !== undefined) next.splice(target, 0, item);
  return next;
}

export function StringListField({
  label,
  items,
  onChange,
  multiline,
  addLabel = "Adicionar",
  max = 12,
  maxLength = 300,
}: {
  label: string;
  items: string[];
  onChange: (v: string[]) => void;
  multiline?: boolean;
  addLabel?: string;
  max?: number;
  maxLength?: number;
}) {
  return (
    <div className="space-y-3">
      <Label>{label}</Label>
      <ul className="space-y-2">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-2">
            {multiline ? (
              <Textarea rows={3} value={item} maxLength={maxLength} aria-label={`${label} ${i + 1}`} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
            ) : (
              <Input value={item} maxLength={maxLength} aria-label={`${label} ${i + 1}`} onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))} />
            )}
            <RowControls index={i} total={items.length} onMove={(d) => onChange(moveItem(items, i, d))} onRemove={() => onChange(items.filter((_, j) => j !== i))} />
          </li>
        ))}
      </ul>
      {items.length < max && (
        <Button type="button" variant="glass" size="sm" className="rounded-full" onClick={() => onChange([...items, ""])}>
          <Plus className="size-3.5" /> {addLabel}
        </Button>
      )}
    </div>
  );
}

export function IconSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="Ícone"><SelectValue /></SelectTrigger>
      <SelectContent className="max-h-72">
        {iconOptions.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            <span className="flex items-center gap-2">
              <o.icon className="size-4 text-metal" /> {o.label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function FeatureListField({ label, items, onChange, max = 12 }: { label: string; items: Feature[]; onChange: (v: Feature[]) => void; max?: number }) {
  const update = (i: number, patch: Partial<Feature>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-3">
      <Label>{label}</Label>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="space-y-3 rounded-2xl border border-border p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Item {i + 1}</span>
              <RowControls index={i} total={items.length} onMove={(d) => onChange(moveItem(items, i, d))} onRemove={() => onChange(items.filter((_, j) => j !== i))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
              <IconSelect value={item.icon} onChange={(v) => update(i, { icon: v })} />
              <Input value={item.title} maxLength={80} placeholder="Título" aria-label={`Título do item ${i + 1}`} onChange={(e) => update(i, { title: e.target.value })} />
            </div>
            <Textarea rows={2} value={item.text} maxLength={240} placeholder="Texto" aria-label={`Texto do item ${i + 1}`} onChange={(e) => update(i, { text: e.target.value })} />
          </li>
        ))}
      </ul>
      {items.length < max && (
        <Button type="button" variant="glass" size="sm" className="rounded-full" onClick={() => onChange([...items, { icon: "Sparkles", title: "", text: "" }])}>
          <Plus className="size-3.5" /> Adicionar item
        </Button>
      )}
    </div>
  );
}

export function TextItemListField({
  label,
  items,
  onChange,
  max = 20,
  textHint,
}: {
  label: string;
  items: TextItem[];
  onChange: (v: TextItem[]) => void;
  max?: number;
  textHint?: string;
}) {
  const update = (i: number, patch: Partial<TextItem>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-3">
      <Label>{label}</Label>
      {textHint && <p className="text-xs text-muted-foreground">{textHint}</p>}
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="space-y-3 rounded-2xl border border-border p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Item {i + 1}</span>
              <RowControls index={i} total={items.length} onMove={(d) => onChange(moveItem(items, i, d))} onRemove={() => onChange(items.filter((_, j) => j !== i))} />
            </div>
            <Input value={item.title} maxLength={120} placeholder="Título" aria-label={`Título do item ${i + 1}`} onChange={(e) => update(i, { title: e.target.value })} />
            <Textarea rows={4} value={item.text} maxLength={3000} placeholder="Texto" aria-label={`Texto do item ${i + 1}`} onChange={(e) => update(i, { text: e.target.value })} />
          </li>
        ))}
      </ul>
      {items.length < max && (
        <Button type="button" variant="glass" size="sm" className="rounded-full" onClick={() => onChange([...items, { title: "", text: "" }])}>
          <Plus className="size-3.5" /> Adicionar item
        </Button>
      )}
    </div>
  );
}

export function PageIntroFields({ label, value, onChange }: { label: string; value: PageIntro; onChange: (v: PageIntro) => void }) {
  return (
    <AdminCard title={label}>
      <TextField label="Selo" value={value.eyebrow} maxLength={40} onChange={(v) => onChange({ ...value, eyebrow: v })} />
      <TextField label="Título" value={value.title} maxLength={160} hint={HIGHLIGHT_HINT} onChange={(v) => onChange({ ...value, title: v })} />
      <TextField label="Descrição (opcional)" value={value.description} multiline maxLength={400} onChange={(v) => onChange({ ...value, description: v })} />
    </AdminCard>
  );
}

export function PlanListField({ items, onChange, max = 6 }: { items: Plan[]; onChange: (v: Plan[]) => void; max?: number }) {
  const update = (i: number, patch: Partial<Plan>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  return (
    <div className="space-y-3">
      <Label>Planos</Label>
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={i} className="space-y-3 rounded-2xl border border-border p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Plano {i + 1}</span>
              <RowControls index={i} total={items.length} onMove={(d) => onChange(moveItem(items, i, d))} onRemove={() => onChange(items.filter((_, j) => j !== i))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
              <IconSelect value={item.icon} onChange={(v) => update(i, { icon: v })} />
              <Input value={item.name} maxLength={60} placeholder="Nome do plano" aria-label={`Nome do plano ${i + 1}`} onChange={(e) => update(i, { name: e.target.value })} />
            </div>
            <Input value={item.summary} maxLength={140} placeholder="Resumo" aria-label={`Resumo do plano ${i + 1}`} onChange={(e) => update(i, { summary: e.target.value })} />
            <StringListField label="O que inclui" items={item.items} max={10} maxLength={90} addLabel="Adicionar item" onChange={(v) => update(i, { items: v })} />
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" className="size-4 accent-metal" checked={item.featured} onChange={(e) => update(i, { featured: e.target.checked })} />
              Destacar este plano
            </label>
          </li>
        ))}
      </ul>
      {items.length < max && (
        <Button type="button" variant="glass" size="sm" className="rounded-full" onClick={() => onChange([...items, { icon: "Sparkles", name: "", summary: "", items: [], featured: false }])}>
          <Plus className="size-3.5" /> Adicionar plano
        </Button>
      )}
    </div>
  );
}

export function SaveBar({
  dirty,
  saving,
  onSave,
  onDiscard,
  onRestoreDefaults,
}: {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
  onRestoreDefaults?: () => void;
}) {
  return (
    <div className="sticky bottom-4 z-20 flex flex-col gap-3 rounded-2xl glass-strong p-3 sm:flex-row sm:items-center sm:justify-between">
      <p className={cn("px-2 text-sm", dirty ? "text-metal-light" : "text-muted-foreground")}>
        {dirty ? "Você tem alterações não salvas." : "Tudo salvo."}
      </p>
      <div className="flex flex-wrap gap-2">
        {onRestoreDefaults && (
          <Button type="button" variant="glass" size="pill" onClick={onRestoreDefaults} disabled={saving}>
            <RotateCcw className="size-4" /> Textos originais
          </Button>
        )}
        <Button type="button" variant="glass" size="pill" onClick={onDiscard} disabled={!dirty || saving}>
          <Undo2 className="size-4" /> Descartar
        </Button>
        <Button type="button" variant="metal" size="pill" onClick={onSave} disabled={!dirty || saving}>
          {saving && <Loader2 className="size-4 animate-spin" />}
          Salvar alterações
        </Button>
      </div>
    </div>
  );
}

export function PreviewFrame({ children, label = "Pré-visualização (ainda não salva)" }: { children: ReactNode; label?: string }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-metal">{label}</p>
      <div className="preview-static pointer-events-none relative max-h-[640px] overflow-hidden rounded-3xl border border-metal/30 bg-background" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}
