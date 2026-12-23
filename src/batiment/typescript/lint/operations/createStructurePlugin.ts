import { domainContent } from "#batiment/typescript/lint/rules/domainContent.ts";
import { importEffectHints } from "#batiment/typescript/lint/rules/importEffectHints.ts";
import { importEffects } from "#batiment/typescript/lint/rules/importEffects.ts";
import { importEnvironments } from "#batiment/typescript/lint/rules/importEnvironments.ts";
import { importExtensions } from "#batiment/typescript/lint/rules/importExtensions.ts";
import { importLayers } from "#batiment/typescript/lint/rules/importLayers.ts";
import { importSpecifiers } from "#batiment/typescript/lint/rules/importSpecifiers.ts";
import { importSurfaces } from "#batiment/typescript/lint/rules/importSurfaces.ts";
import { importTests } from "#batiment/typescript/lint/rules/importTests.ts";
import { importTypeBarrels } from "#batiment/typescript/lint/rules/importTypeBarrels.ts";
import { importWorkspaces } from "#batiment/typescript/lint/rules/importWorkspaces.ts";
import { indexDeclarations } from "#batiment/typescript/lint/rules/indexDeclarations.ts";
import { moduleState } from "#batiment/typescript/lint/rules/moduleState.ts";
import { noMisplacedTests } from "#batiment/typescript/lint/rules/noMisplacedTests.ts";
import { readonlyConstants } from "#batiment/typescript/lint/rules/readonlyConstants.ts";
import { roleCompanions } from "#batiment/typescript/lint/rules/roleCompanions.ts";
import { roleContracts } from "#batiment/typescript/lint/rules/roleContracts.ts";
import { roleExports } from "#batiment/typescript/lint/rules/roleExports.ts";
import { typeOnlyRoles } from "#batiment/typescript/lint/rules/typeOnlyRoles.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";
import type { StructurePlugin } from "#batiment/typescript/lint/types";

/**
 * Creates the ESLint plugin judging files against the structure `host` gives:
 * its `recommended` packs report what breaks the structure, `preferences`
 * a style it suggests.
 */
export function createStructurePlugin(host: LintHost): StructurePlugin {
  return {
    meta: {
      name: "batiment",
      namespace: "batiment",
    },
    rules: {
      "domain-content": domainContent(host),
      "import-effect-hints": importEffectHints(host),
      "import-effects": importEffects(host),
      "import-environments": importEnvironments(host),
      "import-extensions": importExtensions(host),
      "import-layers": importLayers(host),
      "import-specifiers": importSpecifiers(host),
      "import-surfaces": importSurfaces(host),
      "import-tests": importTests(host),
      "import-type-barrels": importTypeBarrels(host),
      "import-workspaces": importWorkspaces(host),
      "index-declarations": indexDeclarations(host),
      "module-state": moduleState(host),
      "no-misplaced-tests": noMisplacedTests(host),
      "readonly-constants": readonlyConstants(host),
      "role-companions": roleCompanions(host),
      "role-contracts": roleContracts(host),
      "role-exports": roleExports(host),
      "type-only-roles": typeOnlyRoles(host),
    },
    configs: {
      "recommended": {
        rules: {
          "batiment/domain-content": "error",
          "batiment/import-environments": "error",
          "batiment/import-extensions": "error",
          "batiment/import-layers": "error",
          "batiment/import-specifiers": "error",
          "batiment/import-surfaces": "error",
          "batiment/import-tests": "error",
          "batiment/import-workspaces": "error",
          "batiment/index-declarations": "error",
          "batiment/no-misplaced-tests": "error",
          "batiment/role-companions": "error",
          "batiment/role-contracts": "error",
          "batiment/role-exports": "error",
          "batiment/type-only-roles": "error",
        },
      },
      "recommended-type-checked": {
        rules: {
          "batiment/import-effect-hints": "warn",
          "batiment/import-effects": "error",
          "batiment/module-state": "error",
          "batiment/readonly-constants": "error",
        },
      },
      "preferences": {
        rules: {
          "batiment/import-type-barrels": "error",
        },
      },
    },
  };
}
