/* Lets Node's own test runner load the app's TypeScript: resolves the "@/" alias and imports
   without an extension, the way the bundler does. Node strips the types itself. */
import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";

const src = new URL("../src/", import.meta.url);

registerHooks({
  resolve(specifier, context, nextResolve) {
    const isAlias = specifier.startsWith("@/");
    if (!isAlias && !specifier.startsWith(".")) return nextResolve(specifier, context);

    const base = isAlias ? new URL(specifier.slice(2), src) : new URL(specifier, context.parentURL);
    for (const suffix of [".ts", "/index.ts"]) {
      const url = new URL(base.href + suffix);
      if (existsSync(fileURLToPath(url))) return { url: url.href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
