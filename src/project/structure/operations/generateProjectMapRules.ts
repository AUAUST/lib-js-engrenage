import { entries, values } from "@auaust/toolkit/object";

import { listForeignNamespaces } from "#project/environments";
import { projectMapRule } from "#project/structure/constants";
import { listMappedEnvironments } from "#project/structure/operations/listMappedEnvironments.ts";
import type { LoadedConfig } from "#project/config";
import type { Directory, Globs } from "#types";

export async function generateProjectMapRules(
  config: LoadedConfig,
  directory: Directory,
): Promise<
  readonly {
    name: string;
    paths?: Globs;
    directives: readonly string[];
  }[]
> {
  const [{ structure, paths }, foreign] = await Promise.all([
    listMappedEnvironments(config),
    listForeignNamespaces(config),
  ]);

  if (values(structure).every((environment) => environment === undefined)) {
    return [];
  }

  const foreignPaths = new Map<string, Globs>();

  for (const { name, globs } of foreign) {
    foreignPaths.set(name, [...(foreignPaths.get(name) ?? []), ...globs]);
  }

  const mapped = entries(structure).filter(([, environment]) => {
    return environment !== undefined;
  });

  return [
    {
      name: projectMapRule,
      paths: mapped.flatMap(([name]) => {
        return paths[name] ?? [];
      }),
      directives: [`project-map ${directory}/${projectMapRule}`],
    },
    ...mapped.map(([name]) => {
      return {
        name: `${projectMapRule}/${name}`,
        paths: paths[name] ?? [],
        directives: [`environment-map ${name}`],
      };
    }),
    ...[...foreignPaths].map(([name, globs]) => {
      return {
        name: `${projectMapRule}/${name}`,
        paths: globs,
        directives: [`foreign-map ${name}`],
      };
    }),
  ];
}
