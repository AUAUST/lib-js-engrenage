import type { GenericSchema, InferOutput } from "valibot";

import type { declareStructureNodes } from "#batiment/scopes/config/declarers/declareStructureNodes.ts";
import type { ResolvedDomainFields } from "#batiment/scopes/types";

type DomainMetadata = InferOutput<
  ReturnType<typeof declareStructureNodes>["metadata"]["domain"]["schema"]
>;

/**
 * The domain contract of a project: batiment's own options and the fields its
 * extensions contribute.
 */
export interface DomainContract {
  /**
   * Validates a `.domain.json`, refusing any key no one declares.
   */
  readonly metadataSchema: GenericSchema<DomainMetadata>;
  /**
   * Validates a domain of the config, which errors name `path`, and resolves the
   * contributed fields it sets.
   *
   * @throws {Error} When `domain` breaks the contract.
   */
  resolveDeclared(domain: unknown, path: string): Partial<ResolvedDomainFields>;
  /**
   * Validates the content of the `.domain.json` at `path`, and resolves the
   * contributed fields it sets apart from its own options.
   *
   * @throws {Error} When `content` breaks the contract.
   */
  resolveMetadata(
    content: unknown,
    path: string,
  ): {
    readonly declared: DomainMetadata;
    readonly contributed: Partial<ResolvedDomainFields>;
  };
  /**
   * Adds to `contributed` the default of each field it lacks, which
   * errors name `path`.
   */
  complete(
    contributed: Partial<ResolvedDomainFields>,
    path: string,
  ): ResolvedDomainFields;
}
