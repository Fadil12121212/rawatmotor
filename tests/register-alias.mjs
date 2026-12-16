import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";

const srcRoot = path.resolve(import.meta.dirname, "../src");

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const rel = specifier.slice(2);
      const candidates = [
        path.join(srcRoot, `${rel}.ts`),
        path.join(srcRoot, `${rel}.tsx`),
        path.join(srcRoot, rel, "index.ts"),
      ];
      for (const file of candidates) {
        if (fs.existsSync(file)) {
          return nextResolve(pathToFileURL(file).href, context);
        }
      }
    }
    return nextResolve(specifier, context);
  },
});
