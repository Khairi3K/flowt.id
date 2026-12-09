import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const roots = ["src", "public"];
const extensions = new Set([".tsx", ".ts", ".css", ".svg"]);
const arbitraryStyle = /(?:^|[\s"'`])(?:[a-z][\w-]*:)*(?:[a-z][\w-]*-)\[[^\]]*(?:\d+(?:\.\d+)?(?:px|rem|vw|vh)|#[0-9a-f]{3,8})[^\]]*\]/gi;
const hexColor = /#[0-9a-f]{3,8}\b/gi;
const violations = [];
const tokenSource = await readFile(join("src", "styles", "tokens.css"), "utf8");
const tokenColors = new Set([...tokenSource.matchAll(hexColor)].map(([color]) => normalizeHex(color)));

function normalizeHex(color) {
  const value = color.slice(1).toLowerCase();
  return value.length === 3 ? [...value].map((char) => char + char).join("") : value;
}

async function walk(directory) {
  let entries;
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(path);
      continue;
    }
    if (!extensions.has(extname(path)) || path === join("src", "styles", "tokens.css")) continue;
    const content = await readFile(path, "utf8");
    for (const match of content.matchAll(arbitraryStyle)) {
      const line = content.slice(0, match.index).split("\n").length;
      violations.push(`${relative(process.cwd(), path)}:${line}: arbitrary style ${match[0]}`);
    }
    for (const match of content.matchAll(hexColor)) {
      if (tokenColors.has(normalizeHex(match[0]))) continue;
      const line = content.slice(0, match.index).split("\n").length;
      violations.push(`${relative(process.cwd(), path)}:${line}: color ${match[0]} is not declared in tokens.css`);
    }
  }
}

for (const root of roots) await walk(root);
if (violations.length) {
  console.error(violations.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Design token sweep bersih: tidak ada nilai arbitrer atau warna hex di luar tokens.css.");
}
