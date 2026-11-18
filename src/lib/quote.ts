import { z } from "zod";
import { DEFAULT_QUOTE_TEMPLATE } from "./content";

const phoneDigits = (v: string) => v.replace(/\D/g, "");

export const quoteSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Informe seu nome completo.")
    .max(100, "Use no máximo 100 caracteres."),
  company: z
    .string()
    .trim()
    .min(2, "Informe o nome da empresa ou do negócio.")
    .max(120, "Use no máximo 120 caracteres."),
  whatsapp: z
    .string()
    .trim()
    .max(20, "Número muito longo.")
    .refine((v) => {
      const d = phoneDigits(v);
      return d.length >= 10 && d.length <= 13;
    }, "Informe um WhatsApp válido com DDD."),
  email: z.string().trim().email("Informe um e-mail válido.").max(255, "E-mail muito longo."),
  service: z.string().trim().min(1, "Selecione o serviço desejado.").max(120),
  description: z
    .string()
    .trim()
    .min(10, "Descreva o que você precisa em pelo menos 10 caracteres.")
    .max(2000, "Use no máximo 2000 caracteres."),
  budget: z.string().trim().max(120),
});

export type QuoteValues = z.infer<typeof quoteSchema>;

export const NOT_INFORMED = "Não informado";

/** Fills the message template. Placeholders: {nome} {empresa} {whatsapp} {email} {servico} {descricao} {orcamento}. */
export function buildQuoteMessage(template: string, v: QuoteValues): string {
  const fields: Record<string, string> = {
    nome: v.name.trim(),
    empresa: v.company.trim() || NOT_INFORMED,
    whatsapp: v.whatsapp.trim(),
    email: v.email.trim(),
    servico: v.service.trim(),
    descricao: v.description.trim(),
    orcamento: v.budget.trim() || NOT_INFORMED,
  };
  const source = template.trim() ? template : DEFAULT_QUOTE_TEMPLATE;
  return source.replace(/\{(\w+)\}/g, (match, key: string) => fields[key] ?? match);
}

/** Formats a Brazilian phone as (61) 98222-9756 while typing. */
export function formatPhone(value: string): string {
  const d = phoneDigits(value).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
