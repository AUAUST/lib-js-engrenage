import { getRunContext } from "#nexus/cli/index";
import {
  readIssue,
  readIssueTree,
  renderIssueRead,
  renderIssueTree,
} from "#tools/github/index";
import { loadValidatedConfig } from "#workflows/config/index";

export default async function (
  reference: string,
  sections: readonly string[],
  { comments, tree }: { comments: boolean; tree: boolean },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadValidatedConfig(process.cwd(), { reporter });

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
