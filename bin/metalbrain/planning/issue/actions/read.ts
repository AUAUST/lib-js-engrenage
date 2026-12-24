import { getRunContext } from "@auaust/extendo";

import {
  readIssue,
  readIssueTree,
  renderIssueRead,
  renderIssueTree,
} from "#metalbrain/planning";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  reference: string,
  sections: readonly string[],
  { comments, tree }: { comments: boolean; tree: boolean },
): Promise<void> {
  const { reporter } = getRunContext();

  const project = await host.loadProject();

  const planning = await project.loadPlanning();

  const outputLimit = await project.loadOutputLimit();

  reporter.log(
    tree
      ? renderIssueTree(await readIssueTree(planning, reference), {
          sections,
          comments,
        })
      : renderIssueRead(await readIssue(planning, reference), {
          sections,
          comments,
          limit: outputLimit,
        }),
  );
}
