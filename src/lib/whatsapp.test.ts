import { describe, expect, it } from "vitest";
import { formatWhatsappDisplay, messages, normalizeWhatsappNumber, whatsappUrl } from "./whatsapp";

describe("WhatsApp links", () => {
  it("points to NVX's WhatsApp number by default", () => {
    expect(whatsappUrl()).toBe("https://wa.me/5561982229756");
  });

  it("includes the selected service name in the automatic message", () => {
    const url = whatsappUrl(messages.service("Landing Pages"));
    expect(url.startsWith("https://wa.me/5561982229756?text=")).toBe(true);
    expect(decodeURIComponent(url.split("?text=")[1] ?? "")).toContain("Landing Pages");
  });

  it("falls back to NVX's number when the configured number is incomplete", () => {
    expect(normalizeWhatsappNumber("6198222")).toBe("5561982229756");
    expect(normalizeWhatsappNumber("")).toBe("5561982229756");
    expect(whatsappUrl(undefined, "abc")).toBe("https://wa.me/5561982229756");
  });

  it("uses a complete configured number", () => {
    expect(whatsappUrl(undefined, "+55 (11) 91234-5678")).toBe("https://wa.me/5511912345678");
  });

  it("shows the number as +55 61 98222-9756", () => {
    expect(formatWhatsappDisplay("5561982229756")).toBe("+55 61 98222-9756");
  });
});
