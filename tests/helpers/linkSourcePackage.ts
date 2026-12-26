import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { isPlainObject, isString } from "@auaust/toolkit";
import { entries, getOwn, record } from "@auaust/toolkit/object";

import manifest from "#package.json" with { type: "json" };

const repositoryRoot = fileURLToPath(new URL("../../", import.meta.url));

const unlinkedEntries: ReadonlySet<string> = new Set([".git", "package.json"]);

const resolveSourceExports = `import { loadConfig } from "#project/config";
const config = await loadConfig(process.cwd(), { searchParents: false });
process.stdout.write(JSON.stringify((await config.resolve("src.exports")) ?? {}));
`;

const sourcesKey = Symbol.for("engrenage.tests.sourceExports");

// @debt resolves the repository's config in a child process, about a second per worker, so mocks of the test importing this helper cannot reach it
function readSourceExports(): Readonly<Record<string, unknown>> {
  const cached: unknown = Reflect.get(globalThis, sourcesKey);

  if (isPlainObject(cached)) {
    return cached;
  }

  const output = execFileSync(
    process.execPath,
    ["--input-type=module", "--eval", resolveSourceExports],
    { cwd: repositoryRoot, encoding: "utf-8" },
  );

  const parsed: unknown = JSON.parse(output);

  if (!isPlainObject(parsed)) {
    throw new TypeError(`Expected the source exports, got ${output}`);
  }

  Reflect.set(globalThis, sourcesKey, parsed);

  return parsed;
}

// @debt exports are rewritten to the source files `src.exports` resolves instead of the tests running the package's build
// @debt Every other repository root entry is linked, `node_modules`, `dist` and agent files included, instead of only what the package publishes and its source mode needs.
export function linkSourcePackage(target: string): void {
  const sources = readSourceExports();

  rmSync(target, {
    recursive: true,
    force: true,
  });

  mkdirSync(target, {
    recursive: true,
  });

  for (const entry of readdirSync(repositoryRoot)) {
    if (!unlinkedEntries.has(entry)) {
      symlinkSync(join(repositoryRoot, entry), join(target, entry));
    }
  }

  const exports = record(
    entries(manifest.exports).map(([path, target]) => {
      const source = getOwn(sources, path);

      return [path, isString(source) ? `./${source}` : target];
    }),
  );

  writeFileSync(
    join(target, "package.json"),
    JSON.stringify({
      ...manifest,
      exports,
    }),
  );
}
