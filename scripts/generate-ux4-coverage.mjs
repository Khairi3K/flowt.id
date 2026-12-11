import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";

const root = process.cwd();
const appRoot = resolve(root, "src/app");
const coveragePath = resolve(root, "docs/design/ux4/coverage.json");
const rubricPath = resolve(root, "docs/design/ux4/rubric.md");
const requiredViewports = [360, 390, 768, 1280];
const requiredLocales = ["id", "en"];

function pagesIn(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? pagesIn(path) : entry.name === "page.tsx" ? [path] : [];
  });
}

function routeFor(pagePath) {
  const segments = relative(appRoot, dirname(pagePath)).split(sep)
    .filter((part) => !/^\([^/]+\)$/.test(part) && !part.startsWith("@"))
    .map((part) => part.replace(/^\[\[\.\.\.(.+)\]\]$/, ":$1?").replace(/^\[\.\.\.(.+)\]$/, ":$1*").replace(/^\[(.+)\]$/, ":$1"));
  return `/${segments.join("/")}`.replace(/\/$/, "") || "/";
}

const existing = JSON.parse(readFileSync(coveragePath, "utf8"));
const oldRoutes = new Map(existing.routes.map((item) => [item.file, item]));
const routes = pagesIn(appRoot).map((pagePath) => {
  const file = relative(root, pagePath).split(sep).join("/");
  return oldRoutes.get(file) ?? {
    route: routeFor(pagePath), file,
    screenshots: Object.fromEntries(["before", "after"].map((phase) => [phase,
      Object.fromEntries(requiredViewports.map((width) => [width, Object.fromEntries(requiredLocales.map((locale) => [locale, []]))])),
    ])),
  };
}).sort((a, b) => a.route.localeCompare(b.route));

let missingCells = 0;
let duplicateLocaleCells = 0;
for (const route of routes) {
  for (const phase of ["before", "after"]) {
    for (const width of requiredViewports) {
      const localeFiles = requiredLocales.map((locale) => route.screenshots?.[phase]?.[width]?.[locale] ?? []);
      for (const files of localeFiles) {
        if (!files.length || files.some((file) => !existsSync(resolve(root, file)))) missingCells++;
      }
      if (localeFiles[0].length && localeFiles[1].length && localeFiles[0].every((file) => localeFiles[1].includes(file))) duplicateLocaleCells++;
    }
  }
}

const rubricText = existsSync(rubricPath) ? readFileSync(rubricPath, "utf8") : "";
const rubricRows = new Map(rubricText.split(/\r?\n/).filter((line) => line.startsWith("| /")).map((line) => {
  const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
  return [cells[0], cells.slice(1, 11)];
}));
const missingRubric = routes.filter(({ route }) => !rubricRows.has(route)).map(({ route }) => route);
const unscoredRubric = routes.filter(({ route }) => {
  const scores = rubricRows.get(route);
  return !scores || scores.length !== 10 || scores.some((score) => !/^[0-5]$/.test(score));
}).map(({ route }) => route);
const complete = missingCells === 0 && duplicateLocaleCells === 0 && missingRubric.length === 0 && unscoredRubric.length === 0;
const result = {
  generatedAt: new Date().toISOString(),
  requiredViewports,
  requiredLocales,
  routeCount: routes.length,
  expectedScreenshotCells: routes.length * requiredViewports.length * requiredLocales.length * 2,
  missingScreenshotCells: missingCells,
  duplicateLocaleCells,
  missingRubricRoutes: missingRubric,
  unscoredRubricRoutes: unscoredRubric,
  complete,
  routes,
};
writeFileSync(coveragePath, `${JSON.stringify(result, null, 2)}\n`);
console.log(`UX-4 coverage: ${routes.length} routes, ${result.expectedScreenshotCells - missingCells} screenshot cells present, ${missingCells} missing, ${duplicateLocaleCells} reused across locales, ${missingRubric.length} rubric routes absent, ${unscoredRubric.length} unscored; ${complete ? "complete" : "incomplete"}.`);
if (process.env.UX4_REQUIRE_FULL_COVERAGE === "1" && !complete) process.exitCode = 1;
