import { declareSection } from "#foundation/options";
import { selectEntry, type ConfigResolver } from "#project/config";
import { formatSchema } from "#project/format/config/schemas/formatSchema.ts";
import type { FormatterEntry } from "#project/format/ports";

export const formatterSection = declareSection({
  declaration: formatSchema,
  resolve(
    _input,
    config: ConfigResolver,
    reading,
  ): Promise<FormatterEntry | false> {
    return selectEntry(config, "format.formatters", {
      key: "format.formatter",
      name: reading.entry("formatter").resolve(undefined),
    });
  },
});
