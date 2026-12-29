import { awaitAll } from "@auaust/toolkit/async";

import { zod } from "#constants";
import { createDefaultPacks } from "#tools/eslint/defaults/operations/createDefaultPacks.ts";
import { createUpstreamRules } from "#tools/eslint/defaults/operations/createUpstreamRules.ts";
import { docLength } from "#tools/eslint/defaults/rules/docLength.ts";
import { docOverrun } from "#tools/eslint/defaults/rules/docOverrun.ts";
import { docRequired } from "#tools/eslint/defaults/rules/docRequired.ts";
import { docTags } from "#tools/eslint/defaults/rules/docTags.ts";
import { documented } from "#tools/eslint/defaults/rules/documented.ts";
import { forbiddenMembers } from "#tools/eslint/defaults/rules/forbiddenMembers.ts";
import { maxPrivateMembers } from "#tools/eslint/defaults/rules/maxPrivateMembers.ts";
import { namingConvention } from "#tools/eslint/defaults/rules/namingConvention.ts";
import { noComplexConciseArrows } from "#tools/eslint/defaults/rules/noComplexConciseArrows.ts";
import { noExternalNamespace } from "#tools/eslint/defaults/rules/noExternalNamespace.ts";
import { noInvertedBooleanCheck } from "#tools/eslint/defaults/rules/noInvertedBooleanCheck.ts";
import { noLooseUndefined } from "#tools/eslint/defaults/rules/noLooseUndefined.ts";
import { noPointlessDynamicImport } from "#tools/eslint/defaults/rules/noPointlessDynamicImport.ts";
import { noRedundantTypes } from "#tools/eslint/defaults/rules/noRedundantTypes.ts";
import { noReturnUndefined } from "#tools/eslint/defaults/rules/noReturnUndefined.ts";
import { noRuntimeTypeof } from "#tools/eslint/defaults/rules/noRuntimeTypeof.ts";
import { noUnnecessaryTypeParameters } from "#tools/eslint/defaults/rules/noUnnecessaryTypeParameters.ts";
import { noUselessReturn } from "#tools/eslint/defaults/rules/noUselessReturn.ts";
import { noZodClassic } from "#tools/eslint/defaults/rules/noZodClassic.ts";
import { noZodNamespace } from "#tools/eslint/defaults/rules/noZodNamespace.ts";
import { preferReturnVoid } from "#tools/eslint/defaults/rules/preferReturnVoid.ts";
import { preferValuedReturn } from "#tools/eslint/defaults/rules/preferValuedReturn.ts";
import { sortExports } from "#tools/eslint/defaults/rules/sortExports.ts";
import { sortImports } from "#tools/eslint/defaults/rules/sortImports.ts";
import { thrownErrors } from "#tools/eslint/defaults/rules/thrownErrors.ts";
import { voidPlacement } from "#tools/eslint/defaults/rules/voidPlacement.ts";
import type { ConfigResolver } from "#project/config";
import type { PackPlugin } from "#tools/eslint/types";

/**
 * Creates the plugin of engrenage's project defaults for one scope.
 */
export async function createDefaultsPlugin(
  config: ConfigResolver,
): Promise<PackPlugin> {
  const [
    docs,
    entities,
    format,
    limits,
    traits,
    dependencies,
    tsconfigPath,
    typescript,
    { tsconfig },
  ] = await awaitAll([
    config.resolve("docs"),
    config.resolve("entities"),
    config.resolve("format"),
    config.resolve("limits"),
    config.resolve("traits"),
    config.resolve("dependencies"),
    config.resolve("tsconfigPath"),
    config.resolve("typescript"),
    config.resolve("typescript.options"),
  ]);

  const facts = {
    docs,
    entities,
    format,
    limits,
    traits,
    tsconfigPath,
    tsconfigFile: tsconfig.path.file,
  };

  const importsTypes = typescript.verbatimModuleSyntax;
  const publishesZod = traits.published && dependencies.hasDependency(zod);

  return {
    meta: {
      name: "engrenage",
      namespace: "engrenage",
    },
    rules: {
      ...createUpstreamRules(facts),
      "doc-length": docLength(facts),
      "doc-overrun": docOverrun(facts),
      "doc-required": docRequired(facts),
      "doc-tags": docTags(facts),
      "documented": documented(facts),
      "forbidden-members": forbiddenMembers(facts),
      "max-private-members": maxPrivateMembers(facts),
      "naming-convention": namingConvention,
      "no-complex-concise-arrows": noComplexConciseArrows(facts),
      "no-external-namespace": noExternalNamespace,
      "no-inverted-boolean-check": noInvertedBooleanCheck,
      "no-loose-undefined": noLooseUndefined,
      "no-pointless-dynamic-import": noPointlessDynamicImport,
      "no-redundant-types": noRedundantTypes,
      "no-return-undefined": noReturnUndefined,
      "no-runtime-typeof": noRuntimeTypeof,
      "no-unnecessary-type-parameters": noUnnecessaryTypeParameters,
      "no-useless-return": noUselessReturn,
      "no-zod-classic": noZodClassic,
      "no-zod-namespace": noZodNamespace,
      "prefer-return-void": preferReturnVoid,
      "prefer-valued-return": preferValuedReturn,
      "sort-exports": sortExports,
      "sort-imports": sortImports(facts),
      "thrown-errors": thrownErrors(facts),
      "void-placement": voidPlacement,
    },
    configs: createDefaultPacks({ importsTypes, publishesZod }),
  };
}
