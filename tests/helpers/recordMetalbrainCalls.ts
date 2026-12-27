import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import manifest from "@auaust/metalbrain/package.json" with { type: "json" };
import { filter, map, join as toolkitJoin } from "@auaust/toolkit/array";
import { entries, keys } from "@auaust/toolkit/object";
import { endsWith } from "@auaust/toolkit/string";

const callsKey = "engrenage.tests.metalbrainCalls";

function renderEntry(path: string, module: string, names: readonly string[]) {
  return `import * as release from ${JSON.stringify(module)};

const calls = globalThis[Symbol.for(${JSON.stringify(callsKey)})];

calls.add(${JSON.stringify(path)});

function record(name, value) {
  return typeof value !== "function" ? value : new Proxy(value, {
    apply(target, self, args) {
      calls.add(\`${path}:\${name}\`);

      return Reflect.apply(target, self, args);
    },
  });
}

${toolkitJoin(
  map(names, (name) => {
    return `export const ${name} = record(${JSON.stringify(name)}, release.${name});`;
  }),
  "\n",
)}
`;
}

/**
 * Routes each module entry of the metalbrain package installed at `directory`
 * through one recording its use. Returns the entries loaded and, as
 * `<entry>:<name>`, the functions called.
 */
export async function recordMetalbrainCalls(
  directory: string,
): Promise<ReadonlySet<string>> {
  const modules = filter(entries(manifest.exports), ([, file]) => {
    return endsWith(file, ".mjs");
  });

  const recorded: Record<string, string> = {};

  for (const [specifier, file] of modules) {
    const module = pathToFileURL(join(directory, file)).href;

    const exported = (await import(module)) as object;

    const recorder = file.replace("./dist/", "./recorded/");

    const target = join(directory, recorder);

    mkdirSync(dirname(target), { recursive: true });

    writeFileSync(
      target,
      renderEntry(specifier.replace("./", ""), module, keys(exported)),
    );

    recorded[specifier] = recorder;
  }

  writeFileSync(
    join(directory, "package.json"),
    JSON.stringify({
      ...manifest,
      exports: { ...manifest.exports, ...recorded },
    }),
  );

  const calls = new Set<string>();

  Reflect.set(globalThis, Symbol.for(callsKey), calls);

  return calls;
}
