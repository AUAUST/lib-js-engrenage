import { loadHelpText } from "#nexus/program-extensions/help/operations/loadHelpText.ts";
import { recordHelpFailure } from "#nexus/program-extensions/help/utils/recordHelpFailure.ts";
import type { ArgumentDeclaration, OptionDeclaration } from "#nexus/cli";
import type { HelpReading } from "#nexus/program-extensions/help/types";

/**
 * Loads what help states of an option or argument beyond its declaration,
 * each failure recorded.
 */
export async function describeDeclared(
  declared: OptionDeclaration | ArgumentDeclaration,
  reading: HelpReading,
): Promise<{
  readonly description: string | undefined;
  readonly choices: readonly string[] | undefined;
}> {
  const [description, choices] = await Promise.all([
    loadHelpText(
      declared.description,
      reading,
      `description of '${declared.name}'`,
    ),
    reading.inspector
      .loadChoices(declared, reading.path)
      .catch((error: unknown) => {
        return void recordHelpFailure(reading, "choices", error);
      }),
  ]);

  return { description, choices: choices ?? undefined };
}
