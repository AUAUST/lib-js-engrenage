import { rulesDirectory } from "#metalbrain/instructions/constants";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { File } from "#types";

/**
 * The installed rule files the host's rule generators own, each with the package
 * contributing its generator, none for the project's own.
 */
export async function listGeneratedRules(
  source: ProjectSource,
): Promise<ReadonlyMap<File, string | undefined>> {
  const generators = (await source.host.listRuleGenerators?.()) ?? [];

  const generated = new Map<File, string | undefined>();

  for (const { name, package: contributor } of generators) {
    for (const file of await source.filesystem.glob([
      `${rulesDirectory}/${name}.md`,
      `${rulesDirectory}/${name}/**/*.md`,
    ])) {
      generated.set(file, contributor);
    }
  }

  return generated;
}
