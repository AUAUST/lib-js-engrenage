import { readFile } from "node:fs/promises";

import { getRunContext } from "@auaust/extendo";

import { commentIssue } from "#metalbrain/planning";
import type { CommandHost } from "#metalbrain/commands";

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
    ? new TextDecoder().decode(
        Buffer.concat(await Array.fromAsync(process.stdin)),
      )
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
  host: CommandHost,
  reference: string,
  {
    body,
    bodyFile,
    edit,
  }: {
    body?: string | undefined;
    bodyFile?: string | undefined;
    edit?: string | undefined;
  },
): Promise<void> {
  const { reporter } = getRunContext();

  const id = readCommentId(edit);

  const content = await readBody(body, bodyFile);

  const project = await host.loadProject();

  const planning = await project.loadPlanning();

  const written = await commentIssue(
    planning,
    await project.loadCitations(),
    reference,
    {
      body: content,
      edit: id,
    },
  );

  for (const warning of written.warnings) {
    reporter.warn(warning);
  }

  reporter.log(
    `${reference}: comment ${written.id} ${written.edited ? "edited" : "posted"}`,
  );
}
