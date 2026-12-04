import { countWords } from "#foundation/markdown/index.ts";
import { ShellSyntaxError } from "#foundation/shell/index.ts";
import {
  parseGithubCommand,
  parseIssueBody,
  readGithubBody,
  type GithubWrite,
} from "#tools/github/index.ts";
import type { WordCapKind, WordCaps } from "#metalbrain/facts/index.ts";
import type { WordCapFinding } from "#metalbrain/records/index.ts";
import type { Directory } from "#types/Directory.ts";

const sectionKinds: Readonly<Partial<Record<string, WordCapKind>>> = {
  "Compass": "compass",
  "Context": "context",
  "Done when": "doneWhen",
};

function measureWrite(
  write: GithubWrite,
  body: string,
  wordCaps: WordCaps,
): WordCapFinding[] {
  const subject = write.label;

  if (write.action === "comment") {
    const words = countWords(body);

    return words > wordCaps.comment
      ? [
          {
            subject,
            kind: "comment",
            words,
            cap: wordCaps.comment,
          },
        ]
      : [];
  }

  const findings: WordCapFinding[] = [];

  for (const { name, content } of parseIssueBody(body).sections) {
    const kind = sectionKinds[name];
    const words = countWords(content);

    if (kind !== undefined && words > wordCaps[kind]) {
      findings.push({
        subject: `${subject}, ${name}`,
        kind,
        words,
        cap: wordCaps[kind],
      });
    }
  }

  return findings;
}

async function readMeasuredBody(
  write: GithubWrite,
  command: string,
  cwd: Directory,
): Promise<string> {
  const body = write.body === undefined
    ? undefined
    : await readGithubBody(write.body, cwd);

  // @debt a body piped from a draft, unreadable or missing when the hook runs is not read, so the whole command's text stands in for it
  return body ?? command;
}

/**
 * Measures the text each issue write of `command` sends against the word caps,
 * reading body files relative to `cwd`.
 */
export async function measureGithubCommand(
  command: string,
  cwd: Directory,
  wordCaps: WordCaps,
): Promise<WordCapFinding[]> {
  let writes;

  try {
    writes = parseGithubCommand(command);
  } catch (error) {
    if (error instanceof ShellSyntaxError) {
      return [];
    }

    throw error;
  }

  const findings = await Promise.all(
    writes.map(async (write) => {
      const body = await readMeasuredBody(write, command, cwd);

      return measureWrite(write, body, wordCaps);
    }),
  );

  return findings.flat();
}
