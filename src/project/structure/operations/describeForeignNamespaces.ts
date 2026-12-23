import { flatMap, map, toDeduplicated } from "@auaust/toolkit/array";

import { formatMarkdownTable } from "#foundation/markdown";
import {
  listForeignNamespaces,
  type ForeignNamespace,
} from "#project/environments";
import { toolchainNeeds } from "#project/languages/constants";
import { projectMapRule } from "#project/structure/constants";
import type { DirectoryDescription } from "#metalbrain/instructions/ports";
import type { LoadedConfig } from "#project/config";

function formatCodeList(values: readonly string[]): string {
  return values.map((value) => `\`${value}\``).join(", ");
}

async function renderForeignMap(
  config: LoadedConfig,
  name: string,
  placed: readonly ForeignNamespace[],
): Promise<string> {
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

/**
 * Describes each active foreign namespace, those of one name together:
 * its languages and, when the `languages.toolchains` contributions active
 * in its scope list engrenage commands for them, those commands and the
 * directories they run from.
 */
export async function describeForeignNamespaces(
  config: LoadedConfig,
): Promise<readonly DirectoryDescription[]> {
  const named = Map.groupBy(await listForeignNamespaces(config), ({ name }) => {
    return name;
  });

  return Promise.all(
    map([...named], async ([name, placed]) => {
      return {
        name: `${projectMapRule}/${name}`,
        paths: flatMap(placed, ({ globs }) => globs),
        text: await renderForeignMap(config, name, placed),
      };
    }),
  );
}
