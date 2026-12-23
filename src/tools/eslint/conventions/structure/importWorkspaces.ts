import { checkScopes } from "#batiment/structure";
import { defineBoundaryConvention } from "#tools/eslint/utils/defineBoundaryConvention.ts";

export default defineBoundaryConvention({
  check: checkScopes,
  description: "A scope never imports a scope inside it, the root never a workspace; it imports any other only by package name, through a declared dependency, onto a subpath it exports.",
});
