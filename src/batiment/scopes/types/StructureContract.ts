import type { InferOutput } from "valibot";

import type { MemberContract } from "#batiment/scopes/apis";
import type { declareStructureNodes } from "#batiment/scopes/config/declarers/declareStructureNodes.ts";
import type { ResolvedDomainFields } from "#batiment/scopes/types/ResolvedDomainFields.ts";
import type { ResolvedNamespaceFields } from "#batiment/scopes/types/ResolvedNamespaceFields.ts";

type Metadata = ReturnType<typeof declareStructureNodes>["metadata"];

/**
 * The contracts of a project's structure members, by kind.
 */
export interface StructureContract {
  /**
   * The contract of every namespace, an environment's root and directories
   * included.
   */
  readonly namespace: MemberContract<
    InferOutput<Metadata["namespace"]["schema"]>,
    ResolvedNamespaceFields
  >;
  /**
   * The contract of every domain, sub-domains included.
   */
  readonly domain: MemberContract<
    InferOutput<Metadata["domain"]["schema"]>,
    ResolvedDomainFields
  >;
}
