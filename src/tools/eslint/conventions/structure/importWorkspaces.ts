import { checkWorkspaces } from "#batiment/structure/index.ts";
import { defineBoundaryConvention } from "#tools/eslint/utils/defineBoundaryConvention.ts";

export default defineBoundaryConvention({
  check: checkWorkspaces,
  description: "A workspace imports another scope only by package name, through a declared dependency, onto a subpath it exports; the root src never imports a workspace.",
});
