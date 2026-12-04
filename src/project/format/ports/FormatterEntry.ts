import type { EntryShape } from "#foundation/extensions/index.ts";
import type { Lazy } from "#foundation/modules/index.ts";
import type { Formatter } from "#project/format/ports/Formatter.ts";
import type { PackageName } from "#types/PackageName.ts";

/**
 * A formatter, which resolves `undefined` for a file it does not format.
 */
export interface FormatterEntry extends EntryShape, Lazy<Formatter> {
  /**
   * The `format.formatter` value selecting this formatter.
   */
  readonly name: string;
  // @debt `package` is validated but read by no consumer, so its contract beyond naming the formatter's package is unknown
  /**
   * npm package providing the formatter.
   */
  readonly package: PackageName;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "format.formatters": FormatterEntry;
    }

    interface Formatters {}
  }
}
