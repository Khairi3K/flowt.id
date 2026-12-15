import { readdir, writeFile } from "node:fs/promises";
import { dirname, relative, resolve, sep } from "node:path";

const root = resolve("docs/design/l2");
const appRoot = resolve("src/app");
const widths = [390, 768, 1280] as const;
const locales = ["id", "en"] as const;
const phases = ["before", "after"] as const;

async function pageFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? pageFiles(path) : entry.name === "page.tsx" ? [path] : [];
  }));
  return nested.flat();
}

function routeFor(file: string): string {
  return `/${relative(appRoot, dirname(file)).split(sep).filter((part) => !/^\([^/]+\)$/.test(part) && !part.startsWith("@")).map((part) => part.replace(/^\[\[\.\.\.(.+)\]\]$/, ":$1?").replace(/^\[\.\.\.(.+)\]$/, ":$1*").replace(/^\[(.+)\]$/, ":$1")).join("/")}`.replace(/\/$/, "") || "/";
}

function slug(route: string): string {
  return route === "/" ? "root" : route.slice(1).replaceAll("/", "__").replaceAll(":", "").replaceAll("*", "all").replaceAll("?", "optional");
}

const routes = (await pageFiles(appRoot)).map((file) => ({ route: routeFor(file), file: relative(process.cwd(), file).split(sep).join("/") }));
routes.push({ route: "/not-found", file: "src/app/not-found.tsx" });
routes.sort((a, b) => a.route.localeCompare(b.route));
const missing: string[] = [];
const screenshots: Record<string, Record<string, string>> = {};

for (const item of routes) {
  screenshots[item.route] = {};
  for (const width of widths) {
    for (const locale of locales) {
      for (const phase of phases) {
        const path = `${phase}/matrix/${width}/${locale}/${slug(item.route)}.png`;
        try {
          const exists = (await readdir(resolve(root, dirname(path)))).includes(`${slug(item.route)}.png`);
          if (!exists) missing.push(path);
          else screenshots[item.route]![`${width}/${locale}/${phase}`] = `docs/design/l2/${path}`;
        } catch { missing.push(path); }
      }
    }
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  routeCount: routes.length,
  requiredViewports: widths,
  requiredLocales: locales,
  requiredPhases: phases,
  missingScreenshotCells: missing.length,
  missing,
  complete: missing.length === 0,
  routes: routes.map((item) => ({ ...item, screenshots: screenshots[item.route] })),
};
await writeFile(resolve(root, "route-coverage.json"), `${JSON.stringify(report, null, 2)}\n`);
if (missing.length) throw new Error(`UX-5 screenshot coverage incomplete: ${missing.join(", ")}`);
console.log(`UX-5 screenshot coverage complete: ${routes.length} app routes × ${widths.length} viewports × ${locales.length} locales × ${phases.length} phases.`);
