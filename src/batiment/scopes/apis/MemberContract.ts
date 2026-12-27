import type { GenericSchema } from "valibot";

import type { OptionPlacement } from "#foundation/options";
import type { File } from "#types";

/**
 * The contract of one kind of structure member: batiment's own options, `Metadata`
 * in its metafile, and the fields extensions contribute to it.
 */
export interface MemberContract<Metadata, Fields> {
  /**
   * Validates the member's metafile, refusing any key no one declares.
   */
  readonly metadataSchema: GenericSchema<Metadata>;
  /**
   * Validates a member of the config, which errors name `placement`, and resolves
   * the contributed fields it sets.
   *
   * @throws {Error} When `member` breaks the contract.
   */
  resolveDeclared(member: unknown, placement: OptionPlacement): Partial<Fields>;
  /**
   * Validates the contributed fields a member without options of batiment's own
   * sets, refusing any other key, and resolves them; errors name `placement`.
   *
   * @throws {Error} When `fields` breaks the contract.
   */
  resolveFields(fields: unknown, placement: OptionPlacement): Partial<Fields>;
  /**
   * Validates the content of the metafile `file`, and resolves the contributed
   * fields it sets apart from its own options.
   *
   * @throws {Error} When `content` breaks the contract.
   */
  resolveMetadata(
    content: unknown,
    file: File,
  ): {
    readonly declared: Metadata;
    readonly contributed: Partial<Fields>;
  };
  /**
   * Adds to `contributed` the default of each field it lacks, which errors
   * name `placement`.
   */
  complete(contributed: Partial<Fields>, placement: OptionPlacement): Fields;
}
