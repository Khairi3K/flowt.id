import manifest from "./institution-logo-manifest.json";

export interface InstitutionLogoRecord {
  status: "available" | "monogram";
  src: string | null;
  source: string | null;
  license?: string | null;
  licenseUrl?: string | null;
  reason: string | null;
}

export const institutionLogoManifest = manifest as Record<string, InstitutionLogoRecord>;

export function resolveInstitutionLogo(
  institutionId: string,
  records: Record<string, InstitutionLogoRecord> = institutionLogoManifest,
): InstitutionLogoRecord | undefined {
  return records[institutionId];
}
