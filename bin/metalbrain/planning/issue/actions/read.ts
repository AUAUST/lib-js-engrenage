import { getRunContext } from "#nexus/cli/index.ts";
import {
  readIssue,
  readIssueTree,
  renderIssueRead,
  renderIssueTree,
} from "#tools/github/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (
  reference: string,
  sections: readonly string[],
  { comments, tree }: { comments: boolean; tree: boolean },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  reporter.log(
    tree
      ? renderIssueTree(await readIssueTree(config, reference), {
          sections,
          comments,
        })
      : renderIssueRead(await readIssue(config, reference), {
          sections,
          comments,
        }),
  );
}
