import { getRunContext } from "#nexus/cli/index";
import {
  readIssue,
  renderIssueComments,
  renderIssueGist,
  selectIssueSections,
} from "#tools/github/index";
import { loadValidatedConfig } from "#workflows/config/index";

export default async function (
  reference: string,
  sections: readonly string[],
  { comments }: { comments: boolean },
): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadValidatedConfig(process.cwd(), { reporter });

  const read = await readIssue(config, reference);

  if (sections.length > 0) {
    reporter.log(selectIssueSections(read, sections));
  }

  if (comments) {
    reporter.log(renderIssueComments(read));
  }

  if (sections.length === 0 && !comments) {
    reporter.log(renderIssueGist(read));
  }
}
