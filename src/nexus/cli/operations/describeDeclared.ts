import { loadChoices } from "#nexus/cli/operations/loadChoices.ts";
import { loadHelpText } from "#nexus/cli/operations/loadHelpText.ts";
import { recordHelpFailure } from "#nexus/cli/utils/recordHelpFailure.ts";
import type {
  ArgumentDeclaration,
  HelpReading,
  OptionDeclaration,
} from "#nexus/cli/types";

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
    loadChoices(reading.reader, declared, reading.path).catch(
      (error: unknown) => {
        return void recordHelpFailure(reading, "choices", error);
      },
    ),
  ]);

  return { description, choices: choices ?? undefined };
}
