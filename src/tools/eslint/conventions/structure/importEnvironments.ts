import { checkNamespaces } from "#batiment/structure/index.ts";
import { defineBoundaryConvention } from "#tools/eslint/utils/defineBoundaryConvention.ts";

// @debt the rule and its description still name top-level namespaces environments, a user-configured name #872 left for a changeset of its own
export default defineBoundaryConvention({
  check: checkNamespaces,
  description: "A module imports only the environments and categories its environment reaches, and never the root file of an environment.",
});
