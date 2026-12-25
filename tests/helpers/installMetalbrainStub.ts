import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { entries, fromEntries, keys } from "@auaust/toolkit/object";

import type { AgentRuntime } from "#metalbrain/runtimes";

const source = new URL("../../src/metalbrain/", import.meta.url);

const texts = new URL("../../data/metalbrain/", import.meta.url);

const textDirectories = ["sections", "rules", "skills", "shared", "templates"];

const entryPaths = [
  "backlog/constants",
  "commands",
  "commands/constants",
  "debt/constants",
  "instructions",
  "instructions/constants",
  "kinds",
  "kinds/constants",
  "lint",
  "planning",
  "records",
  "runtimes",
];

type StubAgent = Pick<AgentRuntime, "name" | "variables">;

const callsKey = "engrenage.tests.metalbrainCalls";

function renderEntry(
  path: string,
  module: string,
  names: readonly string[],
  agents: readonly StubAgent[],
) {
  return `import * as copy from ${JSON.stringify(module)};

const calls = (globalThis[Symbol.for(${JSON.stringify(callsKey)})] ??= new Set());

calls.add(${JSON.stringify(path)});

function record(name, value) {
  return typeof value !== "function" ? value : (...args) => {
    calls.add(\`${path}:\${name}\`);

    return value(...args);
  };
}

const stubbed = {
  ownAgents: copy.ownAgents && [...copy.ownAgents, ...${JSON.stringify(agents)}],
  async loadHostedSource(...args) {
    const source = await copy.loadHostedSource(...args);

    return source && {
      ...source,
      textPackage: {
        ...source.textPackage,
        name: "@auaust/metalbrain",
        root: new URL(".", import.meta.url),
      },
    };
  },
};

${names
  .map((name) => {
    return `export const ${name} = record(${JSON.stringify(name)}, stubbed.${name} ?? copy.${name});`;
  })
  .join("\n")}
`;
}

/**
 * Installs at `root` a stub of metalbrain's package: engrenage's copy with
 * texts of its own and `agents` added. Returns the entries loaded and, as
 * `<entry>:<name>`, the functions called.
 */
export async function installMetalbrainStub(
  root: string,
  agents: readonly StubAgent[] = [],
): Promise<ReadonlySet<string>> {
  const target = join(root, "node_modules/@auaust/metalbrain");

  const files: Record<string, string> = {
    "package.json": JSON.stringify({
      name: "@auaust/metalbrain",
      type: "module",
      exports: fromEntries([
        ...entryPaths.map((path) => {
          return [`./${path}`, `./${path}.js`] as const;
        }),
        ...textDirectories.map((directory) => {
          return [`./${directory}/*.md`, `./texts/${directory}/*.md`] as const;
        }),
      ]),
    }),
  };

  for (const path of entryPaths) {
    const file = path.includes("/") ? `${path}.ts` : `${path}/entry.ts`;
    const module = new URL(file, source).href;

    const exported = (await import(module)) as object;

    files[`${path}.js`] = renderEntry(path, module, keys(exported), agents);
  }

  for (const [file, content] of entries(files)) {
    mkdirSync(dirname(join(target, file)), { recursive: true });
    writeFileSync(join(target, file), content);
  }

  cpSync(fileURLToPath(texts), join(target, "texts"), { recursive: true });

  const calls = new Set<string>();

  Reflect.set(globalThis, Symbol.for(callsKey), calls);

  return calls;
}
