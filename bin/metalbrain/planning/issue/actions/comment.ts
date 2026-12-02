import { readFile } from "node:fs/promises";
import { text } from "node:stream/consumers";

import { getRunContext } from "#nexus/cli/index";
import { commentIssue } from "#tools/github/index";
import { loadValidatedConfig } from "#workflows/config/index";

async function readBody(
  body: string | undefined,
  file: string | undefined,
): Promise<string> {
  if ((body === undefined) === (file === undefined)) {
    throw new Error("Pass the comment's body as one of --body or --body-file");
  }

  if (file === undefined) {
    return body ?? "";
  }

  return file === "-"
    ? await text(process.stdin)
    : await readFile(file, "utf-8");
}

function readCommentId(edit: string | undefined): number | undefined {
  if (edit === undefined) {
    return;
  }

  if (!/^\d+$/u.test(edit)) {
    throw new Error(
      `--edit takes a comment id, such as 3678123456, not ${edit}`,
    );
  }

  return Number(edit);
}

export default async function (
  reference: string,
  {
    body,
    "body-file": bodyFile,
    edit,
  }: {
    "body"?: string | undefined;
    "body-file"?: string | undefined;
    "edit"?: string | undefined;
  },
): Promise<void> {
  const { reporter } = getRunContext();

  const id = readCommentId(edit);

  const content = await readBody(body, bodyFile);

  const config = await loadValidatedConfig(process.cwd(), { reporter });

  const written = await commentIssue(config, reference, {
    body: content,
    edit: id,
  });

  reporter.log(
    `${reference}: comment ${written.id} ${written.edited ? "edited" : "posted"}`,
  );
}
