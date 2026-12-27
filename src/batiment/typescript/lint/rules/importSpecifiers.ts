import type { Rule } from "eslint";

import { find, flatMap, map } from "@auaust/toolkit/array";
import { freeze, values } from "@auaust/toolkit/object";

import { defineBoundaryRule } from "#batiment/typescript/lint/utils/defineBoundaryRule.ts";
import { holdsPath } from "#batiment/typescript/lint/utils/holdsPath.ts";
import { toProjectPath } from "#batiment/typescript/lint/utils/toProjectPath.ts";
import type {
  BoundaryCause,
  BoundaryViolation,
  ImportEdge,
} from "#batiment/structure";
import type { LintHost } from "#batiment/typescript/lint/ports";
import type { File } from "#types";

function violation(cause: BoundaryCause, fix?: string): BoundaryViolation {
  return freeze({
    cause,
    boundary: undefined,
    fix,
  });
}

export function importSpecifiers(host: LintHost): Rule.RuleModule {
  const { root, entities, structure } = host;

  const unclassified = flatMap(values(structure), (environment) => {
    return map(environment?.unclassified, ({ path }) => path) ?? [];
  });

  function unknownPath(file: File): BoundaryViolation {
    const directory = find(unclassified, (candidate) => {
      return holdsPath(candidate, toProjectPath(root, file));
    });

    return directory === undefined
      ? violation("unknownPath")
      : freeze({
          ...violation("unclassifiedPath"),
          unclassified: directory,
        });
  }

  // @debt the check lives in the rule rather than `batiment/structure` with the other checks, because it needs the entity index
  function check({
    file,
    importer,
    resolved,
    targetFile,
    target,
  }: ImportEdge): BoundaryViolation | undefined {
    if (importer === undefined && entities.withinStructure(file)) {
      return unknownPath(file);
    }

    // @debt an unknown path may be a file created after the index was built; refresh the index instead once config loading can (#247)
    if (resolved === undefined) {
      return violation("unknownPath");
    }

    if (targetFile === undefined) {
      return;
    }

    if (targetFile === toProjectPath(root, file)) {
      return violation("selfImport");
    }

    if (target === undefined && entities.withinStructure(targetFile)) {
      return unknownPath(targetFile);
    }

    const fix = (
      resolved.kind === "relative" && importer?.scope === target?.scope
    )
      ? entities.specifierOf(targetFile)
      : undefined;

    return fix === undefined ? undefined : violation("relativePath", fix);
  }

  return defineBoundaryRule({
    host,
    description: "A specifier names a path the structure map knows, through its alias rather than a relative path, and never the importing file itself.",
    check,
  });
}
