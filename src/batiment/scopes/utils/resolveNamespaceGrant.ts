import type {
  NamespaceGrant,
  NamespaceInstance,
  NamespaceRelation,
} from "#batiment/scopes/types";

function capRelation(
  relation: NamespaceRelation | undefined,
  target: NamespaceInstance,
): NamespaceRelation | undefined {
  switch (target.kind.inward) {
    case "open": {
      return relation;
    }

    case "surface": {
      return relation === undefined ? undefined : "surface";
    }

    default:
  }
}

/**
 * The grant `importer` has into `target`, its kind's or its own opt-in's, as the
 * target's kind lets it in; none between scopes.
 */
export function resolveNamespaceGrant(
  importer: NamespaceInstance,
  target: NamespaceInstance,
): NamespaceGrant | undefined {
  if (importer.scope !== target.scope) {
    return;
  }

  const granted = importer.kind.imports?.[target.kind.name];
  const optedIn = importer.imports?.[target.name];

  const relation = capRelation(
    granted === "whole" ? granted : (optedIn?.relation ?? granted),
    target,
  );

  if (relation !== undefined) {
    return optedIn?.dirs === undefined
      ? { relation }
      : { relation, dirs: optedIn.dirs };
  }
}
