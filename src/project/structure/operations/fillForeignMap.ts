import { flatMap, toDeduplicated } from "@auaust/toolkit/array";

import { formatMarkdownTable } from "#foundation/markdown";
import { listForeignNamespaces } from "#project/environments";
import { toolchainNeeds } from "#project/languages/constants";
import type { LoadedConfig } from "#project/config";

function formatCodeList(values: readonly string[]): string {
  return values.map((value) => `\`${value}\``).join(", ");
}

/**
 * The project map of the foreign namespace `name`: its languages and, when
 * the `languages.toolchains` contributions active in its scope list engrenage
 * commands for them, those commands and the directories they run from.
 *
 * @throws When no active foreign namespace is named `name`.
 */
export async function fillForeignMap(
  config: LoadedConfig,
  name?: string,
): Promise<string> {
  const namespaces = await listForeignNamespaces(config);

  const placed = namespaces.filter((namespace) => namespace.name === name);

  if (name === undefined || placed.length === 0) {
    throw new Error(
      `@foreign-map expects an active foreign namespace, got ${name ?? "none"}`,
    );
  }

  const rows = flatMap(
    await Promise.all(
      placed.map(async ({ scope, languages }) => {
        const contributions = await config.context.registry.contributions(
          "languages.toolchains",
          await config.context.scope(scope),
        );

        return flatMap(contributions, ({ entry }) => {
          return languages.includes(entry.language)
            ? [
                [
                  `\`${entry.language}\``,
                  toolchainNeeds[entry.need],
                  `\`pnpm engrenage ${entry.command}\``,
                ] as const,
              ]
            : [];
        });
      }),
    ),
    (scoped) => scoped,
  );

  const languages = toDeduplicated(
    flatMap(placed, (namespace) => namespace.languages),
  );

  const dirs = toDeduplicated(flatMap(placed, (namespace) => namespace.dirs));

  return [
    `# Project map: ${name}`,
    "",
    languages.length === 0
      ? "Another toolchain's project, declaring no language."
      : `Another toolchain's project, in ${formatCodeList(languages)}.`,
    ...(rows.length === 0
      ? []
      : [
          "",
          `Run its tools through these engrenage commands, which pass their arguments through and run from the directory \`pnpm engrenage\` is invoked in: from ${formatCodeList(dirs)}.`,
          "",
          formatMarkdownTable(["Language", "Need", "Command"], rows),
        ]),
  ].join("\n");
}
