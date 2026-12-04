import { declare } from "#foundation/options/config/declarers/declare.ts";
import { fileSchema } from "#foundation/options/config/schemas/fileSchema.ts";
import { describeDefault } from "#foundation/options/utils/describeDefault.ts";
import type { Declaration } from "#foundation/options/ports/Declaration.ts";
import type { Description } from "#foundation/options/types/Description.ts";
import type { ResolvedLocation } from "#foundation/options/types/ResolvedLocation.ts";
import type { File } from "#types/File.ts";

/**
 * Declares a file option resolving to the file with whether the user
 * configured it.
 *
 * @throws At resolve, whatever `assert` throws to reject a configured file.
 * @stable
 */
export function declareLocation(options: {
  /**
   * Describes the option in its schema.
   */
  description: Description;
  /**
   * The default a missing input resolves to, unconfigured.
   */
  optional: {
    /**
     * The default file.
     */
    readonly value: File;
    /**
     * Describes the default in the schema, in place of the file path.
     */
    readonly explain?: string;
  };
  /**
   * Rejects a configured file it finds invalid.
   */
  assert?(file: File): void;
}): Declaration<File | undefined, ResolvedLocation, unknown> {
  const { value } = options.optional;

  return declare(fileSchema, {
    description: options.description,
    optional: {
      explain: options.optional.explain ?? describeDefault({ value }),
      compute() {
        return { file: value, configured: false };
      },
    },
    adjust(input) {
      options.assert?.(input);

      return { file: input, configured: true };
    },
  });
}
