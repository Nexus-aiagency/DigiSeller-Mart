import { describe, expect, test } from "bun:test";
import { hasLicenseAcknowledgment } from "../src/lib/checkout-acknowledgment";

describe("required licensing acknowledgment", () => {
  test("checkout requires acknowledgment, including personal licensing", () => {
    expect(hasLicenseAcknowledgment("personal", null)).toBe(false);
    expect(hasLicenseAcknowledgment("personal", "personal")).toBe(true);
  });

  test("personal acknowledgment cannot authorize commercial or PLR checkout", () => {
    expect(hasLicenseAcknowledgment("commercial", "personal")).toBe(false);
    expect(hasLicenseAcknowledgment("plr", "personal")).toBe(false);
    expect(hasLicenseAcknowledgment("commercial", "commercial")).toBe(true);
    expect(hasLicenseAcknowledgment("plr", "plr")).toBe(true);
  });
});