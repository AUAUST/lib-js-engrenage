import { stringify } from "yaml";

import { formatBlockMarker } from "#foundation/blocks/index.ts";
import { loadLazy } from "#foundation/modules/index.ts";
import {
  endMarker,
  markdownBlocks,
  rulesDirectory,
} from "#metalbrain/instructions/constants.ts";
import { hasPreferredAgents } from "#metalbrain/runtimes/index.ts";
import { listLocationGlobs, type LoadedConfig } from "#project/config/index.ts";
import { loadFragmentRenderer } from "#tools/metalbrain/operations/loadFragmentRenderer.ts";
import type { GeneratedRule } from "#metalbrain/instructions/ports/GeneratedRule.ts";
import type { File } from "#types/File.ts";

function createFragment({ directives }: GeneratedRule): string {
  return directives
    .map((directive) => {
      return `${formatBlockMarker(markdownBlocks, directive)}\n${endMarker}`;
    })
    .join("\n\n");
}

export async function syncGeneratedRules(config: LoadedConfig) {
  const { resolve, context } = config;

  const [filesystem, agents, resources] = await Promise.all([
    context.filesystem,
    resolve("agents"),
    resolve("resources"),
  ]);

  if (!hasPreferredAgents(agents)) {
    return;
  }

  const [generators, renderer] = await Promise.all([
    context.registry.contributions("agents.rules", config),
    loadFragmentRenderer(config),
  ]);

  const written = new Set<File>();

  for (const { entry, extension } of generators) {
    const generate = await loadLazy(entry);

    const rules = await generate(config, rulesDirectory);

    for (const rule of rules) {
      if (rule.name !== entry.name && !rule.name.startsWith(`${entry.name}/`)) {
        throw new Error(
          `Generated rule "${rule.name}" of ${extension.name} lies outside the "${entry.name}" rules it owns`,
        );
      }

      const file = `${rulesDirectory}/${rule.name}.md`;

      const body = await renderer.render(createFragment(rule), file);

      const header = rule.paths === undefined
        ? ""
        : `---\n${stringify({ paths: rule.paths })}---\n\n`;

      await filesystem.write(file, `${header}${body.trim()}\n`);

      written.add(file);
    }
  }

  const located = resources.get("agents.generatedRules");

  const owned = located === undefined
    ? []
    : await filesystem.glob(listLocationGlobs(located.location));

  for (const file of owned) {
    if (!written.has(file)) {
      await filesystem.remove(file);
    }
  }
}
