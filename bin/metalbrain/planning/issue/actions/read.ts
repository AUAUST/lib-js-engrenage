import { getRunContext } from "@auaust/extendo";

import {
  readIssue,
  readIssueTree,
  renderIssueRead,
  renderIssueTree,
} from "#metalbrain/planning";
import { loadRunConfig } from "#tools/extendo";
import { loadPlanningHost } from "#tools/metalbrain";

export default async function (
  reference: string,
  sections: readonly string[],
  { comments, tree }: { comments: boolean; tree: boolean },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const host = await loadPlanningHost(config);

  const { outputLimit } = await config.resolve("agents");

  reporter.log(
    tree
      ? renderIssueTree(await readIssueTree(host, reference), {
          sections,
          comments,
        })
      : renderIssueRead(await readIssue(host, reference), {
          sections,
          comments,
          limit: outputLimit,
        }),
  );
}
