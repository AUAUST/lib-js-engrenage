import { flatMap, includes, join, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import type { DirectoryDescription } from "@auaust/metalbrain/instructions";

import { formatMarkdownTable } from "#foundation/markdown";
import {
  listForeignNamespaces,
  type ForeignNamespace,
} from "#project/environments";
import { toolchainNeeds } from "#project/languages/constants";
import { projectMapRule } from "#project/structure/constants";
import type { LoadedConfig } from "#project/config";

function formatCodeList(values: readonly string[]): string {
  return join(
    map(values, (value) => `\`${value}\``),
    ", ",
  );
}

async function renderForeignMap(
  config: LoadedConfig,
  { id, scope, dirs, languages }: ForeignNamespace,
): Promise<string> {
  const contributions = await config.context.registry.contributions(
    "languages.toolchains",
    await config.context.scope(scope),
  );

  const rows = flatMap(contributions, ({ entry }) => {
    return includes(languages, entry.language)
      ? [
          [
            `\`${entry.language}\``,
            toolchainNeeds[entry.need],
            `\`pnpm engrenage ${entry.command}\``,
          ] as const,
        ]
      : [];
  });

  return join(
    [
      `# Project map: ${id}`,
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
    ],
    "\n",
  );
}

/**
 * Describes each active foreign namespace of every scope: its languages and, when
 * the `languages.toolchains` contributions active in its scope list engrenage
 * commands for them, those commands and the directories they run from.
 */
export async function describeForeignNamespaces(
  config: LoadedConfig,
): Promise<readonly DirectoryDescription[]> {
  return awaitAll(
    map(await listForeignNamespaces(config), async (namespace) => {
      return {
        name: `${projectMapRule}/${namespace.id}`,
        paths: namespace.globs,
        text: await renderForeignMap(config, namespace),
      };
    }),
  );
}
