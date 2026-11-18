export const WHATSAPP_NUMBER = "5561982229756";
const WHATSAPP_BASE = "https://wa.me/";

/** Keeps a configured number only when it is a full Brazilian number with country code; otherwise NVX's number. */
export function normalizeWhatsappNumber(value?: string | null): string {
  const d = (value ?? "").replace(/\D/g, "");
  return d.startsWith("55") && d.length >= 12 && d.length <= 13 ? d : WHATSAPP_NUMBER;
}

/** 5561982229756 -> +55 61 98222-9756 */
export function formatWhatsappDisplay(value?: string | null): string {
  const d = normalizeWhatsappNumber(value);
  const ddd = d.slice(2, 4);
  const rest = d.slice(4);
  const split = rest.length === 9 ? 5 : 4;
  return `+55 ${ddd} ${rest.slice(0, split)}-${rest.slice(split)}`;
}

/** Builds a wa.me link with a pre-filled, URL-encoded message. */
export function whatsappUrl(message?: string, number?: string | null): string {
  const base = `${WHATSAPP_BASE}${normalizeWhatsappNumber(number)}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export const messages = {
  quote: () => "Olá, Vinícius! Vim pelo site da NVX Web Solutions e gostaria de solicitar um orçamento.",
  service: (service: string) =>
    `Olá! Vim pelo site da NVX Web Solutions e tenho interesse no serviço: ${service}. Podemos conversar?`,
  similarProject: (title: string) =>
    `Olá! Vi o projeto "${title}" no site da NVX Web Solutions e quero um projeto semelhante para o meu negócio.`,
  direct: () => "Olá! Vim pelo site da NVX Web Solutions e gostaria de conversar.",
};

/** Link to message a Brazilian customer number (adds the 55 country code when missing). */
export function whatsappUrlTo(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  const full = digits.startsWith("55") && digits.length > 11 ? digits : `55${digits}`;
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}
