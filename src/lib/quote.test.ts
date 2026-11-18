import { describe, expect, it } from "vitest";
import { DEFAULT_QUOTE_TEMPLATE } from "./content";
import { buildQuoteMessage, formatPhone, quoteSchema } from "./quote";
import { whatsappUrl } from "./whatsapp";

const valid = {
  name: "Ana Souza",
  company: "Studio Ana",
  whatsapp: "(61) 99999-0000",
  email: "ana@exemplo.com",
  service: "Landing pages",
  description: "Preciso de uma landing page para meu estúdio.",
  budget: "De R$ 1.000 a R$ 3.000",
};

describe("quote form", () => {
  it("accepts a complete request without a budget", () => {
    expect(quoteSchema.safeParse({ ...valid, budget: "" }).success).toBe(true);
  });

  it.each(["name", "company", "whatsapp", "email", "service", "description"] as const)("requires %s", (field) => {
    expect(quoteSchema.safeParse({ ...valid, [field]: "" }).success).toBe(false);
  });

  it("rejects a WhatsApp number without area code", () => {
    expect(quoteSchema.safeParse({ ...valid, whatsapp: "99999-000" }).success).toBe(false);
  });

  it("builds the message in the requested format", () => {
    expect(buildQuoteMessage(DEFAULT_QUOTE_TEMPLATE, valid)).toBe(
      [
        "Olá! Gostaria de solicitar um orçamento com a NVX Web Solutions.",
        "",
        "Nome: Ana Souza",
        "Empresa: Studio Ana",
        "WhatsApp: (61) 99999-0000",
        "E-mail: ana@exemplo.com",
        "Serviço desejado: Landing pages",
        "Descrição: Preciso de uma landing page para meu estúdio.",
        "Orçamento disponível: De R$ 1.000 a R$ 3.000",
        "",
        "Aguardo o contato!",
      ].join("\n"),
    );
  });

  it("marks a missing budget as not informed", () => {
    expect(buildQuoteMessage(DEFAULT_QUOTE_TEMPLATE, { ...valid, budget: "" })).toContain("Orçamento disponível: Não informado");
  });

  it("uses the default text when the saved template is empty", () => {
    expect(buildQuoteMessage("   ", valid)).toContain("Nome: Ana Souza");
  });

  it("sends the encoded message to +55 61 98222-9756", () => {
    const message = buildQuoteMessage(DEFAULT_QUOTE_TEMPLATE, valid);
    const url = whatsappUrl(message);
    expect(url.startsWith("https://wa.me/5561982229756?text=")).toBe(true);
    expect(url).not.toMatch(/\s/);
    expect(decodeURIComponent(url.split("?text=")[1] ?? "")).toBe(message);
  });

  it("formats phones while typing", () => {
    expect(formatPhone("61982229756")).toBe("(61) 98222-9756");
  });
});
