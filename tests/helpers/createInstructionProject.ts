import { entries, keys } from "@auaust/toolkit/object";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

/**
 * A temporary project whose own config lists a package stating instruction
 * entries, shipping the given bodies, each by its path without `.md`.
 */
export function createInstructionProject({
  instructions,
  bodies,
  files = {},
}: {
  instructions: readonly object[];
  bodies: Record<string, string>;
  files?: Record<string, string>;
}) {
  const contributed = instructions.map((entry) => {
    return { category: "fixture", ...entry };
  });

  return createTemporaryProject({
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"], extensions: ["@fixtures/instructions"] };',
    "AGENTS.md": "Instructions\n",
    "node_modules/@fixtures/instructions/package.json": JSON.stringify({
      name: "@fixtures/instructions",
      type: "module",
      exports: Object.fromEntries([
        ["./agents", "./agents.js"],
        ...["skills", "agents"]
          .filter((kind) => {
            return keys(bodies).some((name) => name.startsWith(`${kind}/`));
          })
          .map((kind) => {
            const pattern = `./metalbrain/${kind}/*.md`;

            return [pattern, pattern];
          }),
      ]),
    }),
    "node_modules/@fixtures/instructions/agents.js": `export default ${JSON.stringify({ instructions: contributed })};`,
    ...Object.fromEntries(
      entries(bodies).map(([name, body]) => {
        return [
          `node_modules/@fixtures/instructions/metalbrain/${name}.md`,
          body,
        ];
      }),
    ),
    ...files,
  });
}
