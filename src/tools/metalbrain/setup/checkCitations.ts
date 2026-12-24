import { locateInstruction } from "#metalbrain/commands";
import { findCitationViolations } from "#metalbrain/instructions";
import { throwViolations } from "#metalbrain/records";
import { hasPreferredAgents } from "#metalbrain/runtimes";
import { listLocationGlobs, type LoadedConfig } from "#project/config";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { getAgentRuntimes } from "#tools/metalbrain/operations/getAgentRuntimes.ts";

/**
 * Checks the citations of the instructions the project wrote: its text outside
 * the `@reference` blocks, and the blocks of the fragments it holds itself.
 *
 * @throws {Error} A citation names a file, skill, rule or section that
 * does not exist.
 */
export async function checkCitations(config: LoadedConfig): Promise<void> {
  const { filesystem } = config.context;

  const agents = await config.resolve("agents");

  if (!hasPreferredAgents(agents)) {
    return;
  }

  const [resources, contributed] = await Promise.all([
    config.resolve("resources"),
    getAgentRuntimes(config),
  ]);

  const runtimes = contributed.filter(({ name }) => {
    return agents.preferred?.some((agent) => agent === name);
  });

  const located = resources.get("agents.generatedRules");

  const generated = new Set(
    located === undefined
      ? []
      : await filesystem.glob(listLocationGlobs(located.location)),
  );

  throwViolations(
    "Agent instructions cite targets that do not exist; name the target, or put text citing none in a code span:",
    await findCitationViolations({
      filesystem,
      instructionFiles: agents.instructionFiles,
      runtimes,
      generated,
      async locate(reference, file) {
        return locateInstruction(createProjectSource(config), reference, file);
      },
    }),
  );
}
