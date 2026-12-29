import { awaitAll } from "@auaust/toolkit/async";

import { zod } from "#constants";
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
import type { EngrenageRules, PackPlugin } from "#tools/eslint/types";

/**
 * Creates the plugin of engrenage's project defaults for one scope: its
 * `recommended` packs report code that can misbehave, does nothing or documents
 * something false, `preferences` ones the rest. Packs leave out the rules whose
 * trait, package or compiler option the scope lacks.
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
    configs: {
      "recommended": {
        rules: {
          "engrenage/doc-tags": "error",
          "engrenage/no-async-iterator-callback": "error",
          "engrenage/no-async-promise-finally": "error",
          "engrenage/no-await-in-promise-methods": "error",
          "engrenage/no-fallthrough": "error",
          "engrenage/no-invalid-void-type": "error",
          "engrenage/no-loose-equal": "error",
          "engrenage/no-multiple-promise-resolver-calls": "error",
          "engrenage/no-pointless-dynamic-import": "error",
          "engrenage/no-promise-executor-return": "error",
          "engrenage/no-single-promise-in-promise-methods": "error",
          "engrenage/no-thenable": "error",
          "engrenage/no-unsafe-promise-all-settled-values": "error",
          "engrenage/no-unused-imports": "error",
          "engrenage/no-unused-vars": "info",
          ...(importsTypes && {
            "engrenage/no-import-type-side-effects": "error",
          }),
        } satisfies EngrenageRules,
      },
      "recommended-type-checked": {
        rules: {
          "engrenage/await-thenable": "error",
          "engrenage/no-floating-promises": "error",
          "engrenage/no-misused-promises": "error",
          "engrenage/no-redundant-types": "info",
          "engrenage/return-await": "error",
          "engrenage/switch-exhaustiveness-check": "error",
        } satisfies EngrenageRules,
      },
      "preferences": {
        rules: {
          "engrenage/adjacent-overload-signatures": "error",
          "engrenage/cognitive-complexity": "error",
          "engrenage/consistent-generic-constructors": "error",
          "engrenage/consistent-type-assertions": "error",
          "engrenage/curly": "error",
          "engrenage/doc-length": "info",
          "engrenage/doc-overrun": "warn",
          "engrenage/forbidden-members": "error",
          "engrenage/logical-assignment-operators": "error",
          "engrenage/max-lines": "error",
          "engrenage/max-lines-per-function": "error",
          "engrenage/max-private-members": "error",
          "engrenage/method-signature-style": "error",
          "engrenage/name-replacements": "error",
          "engrenage/naming-convention": "info",
          "engrenage/no-await-expression-member": "error",
          "engrenage/no-commonjs": "error",
          "engrenage/no-complex-concise-arrows": "error",
          "engrenage/no-duplicates": "error",
          "engrenage/no-else-return": "error",
          "engrenage/no-external-namespace": "error",
          "engrenage/no-extraneous-class": "error",
          "engrenage/no-identical-functions": "error",
          "engrenage/no-inferrable-types": "error",
          "engrenage/no-inverted-boolean-check": "error",
          "engrenage/no-loose-undefined": "error",
          "engrenage/no-return-undefined": "error",
          "engrenage/no-runtime-typeof": "error",
          "engrenage/no-typeof-undefined": "error",
          "engrenage/no-unneeded-ternary": "error",
          "engrenage/no-useless-promise-resolve-reject": "error",
          "engrenage/no-useless-return": "error",
          "engrenage/no-useless-undefined": "error",
          "engrenage/numeric-separators-style": "error",
          "engrenage/object-shorthand": "error",
          "engrenage/operator-assignment": "error",
          "engrenage/prefer-const": "error",
          "engrenage/prefer-function-declaration": "error",
          "engrenage/prefer-function-type": "error",
          "engrenage/prefer-node-protocol": "error",
          "engrenage/prefer-object-spread": "error",
          "engrenage/prefer-promise-static-methods": "error",
          "engrenage/prefer-return-void": "error",
          "engrenage/prefer-top-level-await": "error",
          "engrenage/prefer-type-literal-last": "error",
          "engrenage/sort-exports": "error",
          "engrenage/sort-imports": "error",
          "engrenage/sort-named-exports": "error",
          "engrenage/sort-named-imports": "error",
          "engrenage/switch-case-braces": "error",
          "engrenage/text-encoding-identifier-case": "error",
          "engrenage/thrown-errors": "error",
          "engrenage/unified-signatures": "error",
          "engrenage/void-placement": "error",
          ...(importsTypes && {
            "engrenage/consistent-type-imports": "error",
          }),
          ...(publishesZod && {
            "engrenage/no-zod-classic": "error",
            "engrenage/no-zod-namespace": "error",
          }),
        } satisfies EngrenageRules,
      },
      "preferences-type-checked": {
        rules: {
          "engrenage/doc-required": "warn",
          "engrenage/documented": "info",
          "engrenage/no-confusing-void-expression": "error",
          "engrenage/no-unnecessary-type-parameters": "info",
          "engrenage/prefer-optional-chain": "error",
          "engrenage/prefer-readonly": "error",
          "engrenage/prefer-valued-return": "warn",
        } satisfies EngrenageRules,
      },
    },
  };
}
