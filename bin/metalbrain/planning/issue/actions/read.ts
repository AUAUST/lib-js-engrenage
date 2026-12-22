import { getRunContext } from "@auaust/extendo";

import { loadRunConfig } from "#tools/extendo";
import {
  readIssue,
  readIssueTree,
  renderIssueRead,
  renderIssueTree,
} from "#tools/github";

export default async function (
  reference: string,
  sections: readonly string[],
  { comments, tree }: { comments: boolean; tree: boolean },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const { outputLimit } = await config.resolve("agents");

  reporter.log(
    tree
      ? renderIssueTree(await readIssueTree(config, reference), {
          sections,
          comments,
        })
      : renderIssueRead(await readIssue(config, reference), {
          sections,
          comments,
          limit: outputLimit,
        }),
  );
}
