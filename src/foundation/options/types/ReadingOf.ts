import type {
  ObjectReading,
  OptionReading,
  RecordReading,
} from "#foundation/options/apis";
import type { Declaration } from "#foundation/options/ports";
import type { DeclarationEntries } from "#foundation/options/types/DeclarationEntries.ts";
import type { ObjectDeclaration } from "#foundation/options/types/ObjectDeclaration.ts";
import type { RecordDeclaration } from "#foundation/options/types/RecordDeclaration.ts";
import type { ReferenceDeclaration } from "#foundation/options/types/ReferenceDeclaration.ts";

/**
 * The reading of the option `Source` declares, `Unset` being its input when no
 * source sets it; `never` when `Source` is no declaration.
 */
export type ReadingOf<
  Source,
  Unset = never,
> = Source extends ReferenceDeclaration<infer Target, unknown, unknown, never>
  ? ReadingOf<Target, Unset>
  : Source extends ObjectDeclaration<
        infer Entries extends DeclarationEntries,
        infer Input,
        infer Output,
        infer Context
      >
    ? ObjectReading<Entries, Input | Unset, Output, Context>
    : Source extends RecordDeclaration<
          infer Member,
          infer Input,
          infer Output,
          infer Context
        >
      ? RecordReading<Member, Input | Unset, Output, Context>
      : Source extends Declaration<infer Input, infer Output, infer Context>
        ? OptionReading<Input | Unset, Output, Context>
        : never;
