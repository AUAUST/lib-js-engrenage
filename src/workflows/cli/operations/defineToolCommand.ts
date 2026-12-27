import {
  forwardingCommand,
  type ForwardingCommandDeclaration,
} from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";
import { awaitAll } from "@auaust/toolkit/async";
import { defined } from "@auaust/toolkit/object";

import { loadLazy, type Loadable } from "#foundation/modules";
import type { KnownPackageName } from "#types";
import type { ToolAction } from "#workflows/cli/types";

export function defineToolCommand({
  name,
  aliases = [],
  description,
  consider,
  packageName,
  binary = packageName,
  message,
  root = false,
  action,
}: {
  name: string;
  aliases?: readonly string[];
  description?: string;
  consider?: string;
  packageName: KnownPackageName;
  binary?: string;
  message?: string;
  root?: boolean;
  action?(): Promise<Loadable<ToolAction>>;
}): ForwardingCommandDeclaration {
  return forwardingCommand({
    name,
    aliases,
    ...defined({ description }),
    annotations: consider === undefined ? [] : [helpNotes({ consider })],
    async action() {
      const [loaded, { runTool }] = await awaitAll([
        action === undefined ? undefined : loadLazy({ load: action }),
        import("#workflows/cli/operations/runTool.ts"),
      ]);

      return async (args: readonly string[]) => {
        await runTool(
          {
            packageName,
            binary,
            message,
            root,
            action: loaded,
          },
          [...args],
        );
      };
    },
  });
}
