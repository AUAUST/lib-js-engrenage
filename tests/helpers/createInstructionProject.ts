import { entries, keys } from "@auaust/toolkit/object";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

/**
 * A temporary project whose extension contributes instruction entries, shipping
 * the given bodies, each by its path without `.md`.
 */
export function createInstructionProject({
  instructions,
  bodies,
  files = {},
  preferred = "claude",
  contributes = "",
}: {
  instructions: readonly object[];
  bodies: Record<string, string>;
  files?: Record<string, string>;
  preferred?: string;
  contributes?: string;
}) {
  const contributed = instructions.map((entry) => {
    return { category: "fixture", ...entry };
  });

  return createTemporaryProject({
    "package.json": '{"type":"module","repository":"github:acme/consumer"}',
    "engrenage.config.ts": [
      "export default {",
      `  agents: { preferred: ["${preferred}"] },`,
      `  extensions: [{ name: "fixture", root: new URL("./node_modules/@fixtures/instructions/", import.meta.url), contributes: { "agents.instructions": ${JSON.stringify(contributed)}, ${contributes} } }],`,
      "};",
    ].join("\n"),
    "AGENTS.md": "Instructions\n",
    "node_modules/@fixtures/instructions/package.json": JSON.stringify({
      name: "@fixtures/instructions",
      exports: Object.fromEntries(
        ["skills", "agents"]
          .map((kind) => `./metalbrain/${kind}/`)
          .filter((directory) => {
            return keys(bodies).some((name) => {
              return `./metalbrain/${name}`.startsWith(directory);
            });
          })
          .map((directory) => {
            return [`${directory}*.md`, `${directory}*.md`];
          }),
      ),
    }),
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
