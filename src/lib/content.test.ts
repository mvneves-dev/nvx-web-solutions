import { describe, expect, it } from "vitest";
import { buildSiteContent, defaultSettings, mergeWithDefaults, resolveLink, splitHighlight } from "./content";

describe("site content", () => {
  it("uses saved texts over the defaults", () => {
    const c = buildSiteContent({
      settings: [{ key: "home", value: { title: "Novo título" } }],
      services: [],
      faqs: [],
      testimonials: [],
    });
    expect(c.home.title).toBe("Novo título");
    expect(c.home.subtitle).toBe(defaultSettings.home.subtitle);
  });

  it("ignores saved values with the wrong shape", () => {
    const merged = mergeWithDefaults(defaultSettings.home, { title: 42, highlights: "x" });
    expect(merged.title).toBe(defaultSettings.home.title);
    expect(merged.highlights).toEqual(defaultSettings.home.highlights);
  });

  it("falls back to the original services and FAQ when the database is unreachable", () => {
    const c = buildSiteContent({ settings: null, services: null, faqs: null, testimonials: null });
    expect(c.services).toHaveLength(10);
    expect(c.faqs).toHaveLength(8);
    expect(c.testimonials).toEqual([]);
  });

  it("sends every default quote button to the quote form", () => {
    expect(defaultSettings.home.primaryCta.href).toBe("/orcamento");
    expect(defaultSettings.home.ctaPrimary.href).toBe("/orcamento");
  });

  it("resolves button destinations safely", () => {
    expect(resolveLink("/servicos")).toEqual({ kind: "internal", to: "/servicos" });
    expect(resolveLink("https://exemplo.com")).toEqual({ kind: "external", href: "https://exemplo.com" });
    expect(resolveLink("javascript:alert(1)")).toEqual({ kind: "internal", to: "/orcamento" });
    const wa = resolveLink("whatsapp");
    expect(wa.kind === "external" && wa.href.startsWith("https://wa.me/5561982229756")).toBe(true);
  });

  it("highlights starred words", () => {
    expect(splitHighlight("Somos a *NVX*")).toEqual([
      { text: "Somos a ", highlight: false },
      { text: "NVX", highlight: true },
    ]);
  });
});

describe("pages and legal content", () => {
  it("uses saved plans and menu labels, keeping defaults for missing fields", () => {
    const c = buildSiteContent({
      settings: [{ key: "pages", value: { navHome: "Home", plans: [{ name: "Básico", items: ["Site"], featured: true }] } }],
      services: null,
      faqs: null,
      testimonials: null,
    });
    expect(c.pages.navHome).toBe("Home");
    expect(c.pages.navContact).toBe("Contato");
    expect(c.pages.plans).toHaveLength(1);
    expect(c.pages.plans[0]?.name).toBe("Básico");
    expect(c.pages.plans[0]?.featured).toBe(true);
    expect(c.pages.plans[0]?.icon).toBe("MonitorSmartphone");
  });

  it("falls back to the default legal sections when saved data is malformed", () => {
    const c = buildSiteContent({ settings: [{ key: "legal", value: { termsSections: "oops" } }], services: null, faqs: null, testimonials: null });
    expect(c.legal.termsSections).toEqual(defaultSettings.legal.termsSections);
  });
});
