/* Lets Node's own test runner load the app's TypeScript: resolves the "@/" alias and imports
   without an extension, the way the bundler does. Node strips the types itself, except in .tsx files,
   which need the TypeScript compiler for the JSX. */
import { existsSync, readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

import ts from "typescript";

const src = new URL("../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    // Next's package has no exports map, so Node needs the extension: "next/headers" is headers.js.
    if (/^next\/\w+$/.test(specifier)) return nextResolve(`${specifier}.js`, context);

    const isAlias = specifier.startsWith("@/");
    if (!isAlias && !specifier.startsWith(".")) return nextResolve(specifier, context);

    const base = isAlias ? new URL(specifier.slice(2), src) : new URL(specifier, context.parentURL);
    for (const suffix of [".ts", ".tsx", "/index.ts"]) {
      const url = new URL(base.href + suffix);
      if (existsSync(fileURLToPath(url))) return { url: url.href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.endsWith(".tsx")) return nextLoad(url, context);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ESNext },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});
