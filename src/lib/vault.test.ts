import { describe, it, expect } from "vitest";
import {
  VAULT_PAYMENT_RAIL_IDS,
  validateVaultRequest,
  validateVaultDropInput,
  isValidVaultToken,
  buildVaultAccessUrl,
  vaultPaymentLabel,
  formatVaultPrice,
} from "@/lib/vault";

describe("vault scaffolding helpers", () => {
  it("supports every flexible payment rail including adult processors and crypto", () => {
    for (const rail of ["venmo", "cashapp", "paypal", "ccbill", "segpay", "verotel", "crypto", "cash"]) {
      expect(VAULT_PAYMENT_RAIL_IDS).toContain(rail);
    }
    expect(vaultPaymentLabel("ccbill")).toBe("CCBill");
    expect(vaultPaymentLabel("unknown")).toBe("unknown");
  });

  it("validates access requests", () => {
    const ok = validateVaultRequest({
      drop_id: "vdrop_1",
      client_name: "  Jane   Doe ",
      client_email: "Jane@Example.com",
      payment_method: "Venmo",
      note: "  hi ",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.value.client_name).toBe("Jane Doe");
      expect(ok.value.client_email).toBe("jane@example.com");
      expect(ok.value.payment_method).toBe("venmo");
      expect(ok.value.note).toBe("hi");
    }
    const bad = validateVaultRequest({ drop_id: "", client_name: "J", client_email: "nope", payment_method: "bitcoin" });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors.length).toBeGreaterThanOrEqual(4);
  });

  it("validates drops and requires http(s) delivery URLs", () => {
    const ok = validateVaultDropInput({
      title: "Mixer Set",
      description: "Photos",
      price_cents: 4500,
      delivery_url: "https://storage.example.com/drop",
      status: "active",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.value.price_cents).toBe(4500);
    const bad = validateVaultDropInput({ title: "x", delivery_url: "javascript:alert(1)" });
    expect(bad.ok).toBe(false);
    const placeholder = validateVaultDropInput({ title: "No URL yet", status: "draft" });
    expect(placeholder.ok).toBe(true);
    if (placeholder.ok) expect(placeholder.value.delivery_url).toBeNull();
  });

  it("validates access tokens and builds access urls", () => {
    const token = "b".repeat(32);
    expect(isValidVaultToken(token)).toBe(true);
    expect(isValidVaultToken("B".repeat(32))).toBe(false);
    expect(isValidVaultToken("../vault")).toBe(false);
    expect(buildVaultAccessUrl("https://www.wyzdesign.com/", token)).toBe(`https://www.wyzdesign.com/vault/access/${token}`);
  });

  it("formats prices safely", () => {
    expect(formatVaultPrice(4500)).toBe("$45");
    expect(formatVaultPrice(1999)).toBe("$19.99");
    expect(formatVaultPrice(null)).toBe("Contact for pricing");
  });
});
