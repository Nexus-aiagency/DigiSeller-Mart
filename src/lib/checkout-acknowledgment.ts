import type { LicenseTier } from "@/components/product/LicenseSelector";

export function hasLicenseAcknowledgment(selectedTier: LicenseTier, acknowledgedTier: LicenseTier | null): boolean {
  return selectedTier === acknowledgedTier;
}