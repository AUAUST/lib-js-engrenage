import { utils } from "#project/roles";
import { createBarrelProject } from "#tests/helpers/createBarrelProject.ts";
import type { Role } from "#batiment/roles";

export function createBarrelKit({
  files,
  guard = { reexport: "flat" },
  object = {},
  roles = [],
  namespaces = {},
  extensions = [],
  dirs,
  tests,
}: {
  files: Record<string, string>;
  guard?: Record<string, unknown>;
  object?: Record<string, unknown>;
  roles?: readonly Role[];
  namespaces?: Record<string, Record<string, unknown>>;
  extensions?: readonly unknown[];
  dirs?: readonly string[];
  tests?: Record<string, unknown>;
}) {
  return createBarrelProject({
    files,
    roles: [utils({ collected: true, public: true }), ...roles],
    domains: {
      "*": { public: true },
      guard,
      object,
    },
    namespaces,
    extensions,
    dirs,
    tests,
  });
}
