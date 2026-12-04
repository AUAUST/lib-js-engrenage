import { once } from "@auaust/toolkit/function";

import type { LoadedContext } from "#batiment/context/apis/LoadedContext.ts";
import type { ContextPort } from "#batiment/context/ports/ContextPort.ts";
import type { ResolvedStructure } from "#batiment/structure/index.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { Directory } from "#types/Directory.ts";

export function load(
  context: ContextPort,
  filesystem: Filesystem,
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

  return { discover, walk };
}
