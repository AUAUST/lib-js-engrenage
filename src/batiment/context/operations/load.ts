import { flat } from "@auaust/toolkit/array";
import { once } from "@auaust/toolkit/function";
import { entries, freeze, record, values } from "@auaust/toolkit/object";

import type { LoadedContext } from "#batiment/context/apis";
import type { ContextPort } from "#batiment/context/ports";
import type { ReadableFilesystem } from "#batiment/files";
import type { ResolvedStructure } from "#batiment/structure";
import type { Directory } from "#types";

export function load(
  context: ContextPort,
  filesystem: ReadableFilesystem,
): LoadedContext {
  const discover = once(async () => {
    const {
      discoverContext,
    } = await import("#batiment/context/operations/discoverContext.ts");

    return discoverContext(context, filesystem);
  });

  const walks = new Map<Directory, Promise<ResolvedStructure>>();

  async function walkOnce(dir: Directory): Promise<ResolvedStructure> {
    const discovery = await discover();

    const [declarations, { walkScope }] = await Promise.all([
      context.scope(dir),
      import("#batiment/context/operations/walkScope.ts"),
    ]);

    return walkScope({
      dir,
      declarations,
      discovery,
      filesystem,
    });
  }

  function walk(dir: Directory): Promise<ResolvedStructure> {
    let walked = walks.get(dir);

    if (walked === undefined) {
      walked = walkOnce(dir);

      walks.set(dir, walked);
    }

    return walked;
  }

  async function walkAll(): Promise<ResolvedStructure> {
    const [
      { tree },
      { getNamespaceId },
    ] = await Promise.all([discover(), import("#batiment/scopes")]);

    const structures = await Promise.all(
      values(tree.scopes).map(async ({ key, dir }) => {
        return entries(await walk(dir)).map(([name, structure]) => {
          return [getNamespaceId(key, name), structure] as const;
        });
      }),
    );

    return freeze(record(flat(structures)));
  }

  return {
    discover,
    walk,
    walkAll,
  };
}
