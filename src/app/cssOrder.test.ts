// The entry's global CSS must cascade in the prototype's order: the static import graph of
// P:main.tsx -> P:App.tsx -> P:layout/AppLayout.tsx (index, App, Skeleton, AppLayout, admin, LoginPage, SegmentedTabs).
import { expect, test } from "vitest";

const SOURCES = import.meta.glob<string>(["/src/**/*.ts", "/src/**/*.svelte", "!/src/**/*.test.ts"], { query: "?raw", import: "default", eager: true });
const CSS = new Set(Object.keys(import.meta.glob("/src/**/*.css")));
const STATIC_IMPORT = /^\s*(?:import|export)\s+(?!type\b)(?:[^"']*?\sfrom\s+)?["']([^"']+)["']/gm;

function join(dir: string, spec: string): string {
  const parts = dir.split("/");
  for (const seg of spec.split("/")) {
    if (seg === "..") parts.pop();
    else if (seg !== ".") parts.push(seg);
  }
  return parts.join("/");
}

function resolveFile(base: string): string | null {
  for (const file of [base, `${base}.ts`, `${base}.svelte`, `${base}/index.ts`]) {
    if (file in SOURCES || CSS.has(file)) return file;
  }
  return null;
}

function cssOrder(entry: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  const walk = (file: string) => {
    if (seen.has(file)) return;
    seen.add(file);
    if (file.endsWith(".css")) return void out.push(file.slice(file.lastIndexOf("/") + 1));
    for (const [, spec] of SOURCES[file].matchAll(STATIC_IMPORT)) {
      if (!spec.startsWith(".")) continue;
      const target = resolveFile(join(file.slice(0, file.lastIndexOf("/")), spec));
      if (target) walk(target);
    }
  };
  walk(entry);
  return out;
}

test("entry CSS order matches the prototype", () => {
  expect(cssOrder("/src/app/main.ts")).toEqual([
    "index.css", "App.css", "Skeleton.css", "AppLayout.css", "admin.css", "LoginPage.css", "SegmentedTabs.css",
  ]);
});
