import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { institutions } from "../src/data/seed/institutions";
import type { InstitutionLogoRecord } from "../src/lib/institution-logos";

const slugs: Record<string, string[]> = {
  bca: ["bca"], mandiri: ["bankmandiri", "mandiri"], bni: ["bni"], bri: ["bri"],
  bsi: ["bankbsi", "banksyariahindonesia"], btn: ["bankbtn", "btn"],
  "cimb-niaga": ["cimb"], danamon: ["danamon"], permata: ["permatabank"],
  "maybank-id": ["maybank"], "ocbc-id": ["ocbc"], panin: ["panin"], mega: ["bankmega"],
  jago: ["bankjago", "jago"], blu: ["blubybcadigital"], neo: ["bankneocommerce"],
  seabank: ["seabank"], allo: ["allobank"], gopay: ["gopay"], ovo: ["ovo"], dana: ["dana"],
  shopeepay: ["shopeepay", "shopee"], linkaja: ["linkaja"], isaku: ["isaku"],
  jenius: ["jenius"], flip: ["flip"], wise: ["wise"], paypal: ["paypal"], chase: ["chase"],
  "bank-of-america": ["bankofamerica"], "wells-fargo": ["wellsfargo"], "citibank-us": ["citibank"],
  "capital-one": ["capitalone"], "hsbc-sg": ["hsbc"], dbs: ["dbs"], "ocbc-sg": ["ocbc"],
  uob: ["uob"], "maybank-sg": ["maybank"], "cimb-my": ["cimb"], "maybank-my": ["maybank"],
  "public-bank": ["publicbank"], rhb: ["rhb"], "hsbc-my": ["hsbc"],
  "standard-chartered": ["standardchartered"],
};

const manifestPath = resolve("src/lib/institution-logo-manifest.json");
const assetRoot = resolve("public/institutions");
const results: Record<string, InstitutionLogoRecord> = {};
await mkdir(assetRoot, { recursive: true });

type IconMetadata = { title: string; slug?: string; source: string; license?: { type: string; url?: string } };
let iconCatalog: IconMetadata[] = [];
let networkFailure: string | null = null;
try {
  const response = await fetch("https://cdn.jsdelivr.net/npm/simple-icons@v16/data/simple-icons.json", { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Simple Icons catalog returned HTTP ${response.status}`);
  const data = await response.json() as IconMetadata[] | { icons: IconMetadata[] };
  iconCatalog = Array.isArray(data) ? data : data.icons;
} catch (error) {
  networkFailure = error instanceof Error ? error.message : String(error);
}
const iconsBySlug = new Map(iconCatalog.map((icon) => [icon.slug ?? "", icon]));

await Promise.all(institutions.map(async (institution) => {
  const candidates = slugs[institution.id] ?? [];
  let reason = networkFailure
    ? `Network unavailable: ${networkFailure}`
    : candidates.length ? "No matching Simple Icons asset was found." : "No verified Simple Icons slug is configured.";

  if (!networkFailure) for (const slug of candidates) {
    const metadata = iconsBySlug.get(slug);
    if (!metadata) continue;
    if (metadata.license?.type !== "CC0-1.0") {
      reason = `Per-icon license is ${metadata.license?.type ?? "unlisted"}; automatic download requires CC0-1.0.`;
      continue;
    }
    const assetUrl = `https://cdn.jsdelivr.net/npm/simple-icons@v16/icons/${slug}.svg`;
    let response: Response;
    try {
      response = await fetch(assetUrl, { signal: AbortSignal.timeout(8000) });
    } catch (error) {
      reason = `Network unavailable: ${error instanceof Error ? error.message : String(error)}`;
      break;
    }
    if (!response.ok) { reason = `Asset request returned HTTP ${response.status}.`; continue; }

    const svg = await response.text();
    if (!/<svg(?:\s|>)/i.test(svg) || /<script|foreignObject|\bon\w+\s*=|(?:href|xlink:href)\s*=/i.test(svg)) {
      reason = `Rejected invalid SVG from ${assetUrl}.`;
      continue;
    }

    const filename = `${institution.id}.svg`;
    await writeFile(resolve(assetRoot, filename), svg, "utf8");
    results[institution.id] = {
      status: "available", src: `/institutions/${filename}`, source: metadata.source,
      license: metadata.license.type, licenseUrl: metadata.license.url ?? "https://creativecommons.org/publicdomain/zero/1.0/", reason: null,
    };
    return;
  }

  results[institution.id] = { status: "monogram", src: null, source: null, license: null, licenseUrl: null, reason };
}));

await writeFile(manifestPath, `${JSON.stringify(results, null, 2)}\n`, "utf8");
const available = Object.entries(results).filter(([, item]) => item.status === "available");
const fallback = Object.entries(results).filter(([, item]) => item.status === "monogram");
console.log(`Available logos (${available.length}): ${available.map(([id]) => id).join(", ") || "none"}`);
console.log(`Monogram fallback (${fallback.length}):`);
for (const [id, item] of fallback) console.log(`- ${id}: ${item.reason}`);
