import { posix } from "node:path";

import { integer, minValue, number, pipe, record, string } from "valibot";

import { parseJson } from "#foundation/json/index.ts";
import { validate } from "#foundation/options/index.ts";
import {
  agentsFile,
  rulesDirectory,
} from "#metalbrain/instructions/constants.ts";
import { parseInstruction } from "#metalbrain/instructions/index.ts";
import { throwViolations } from "#metalbrain/records/index.ts";
import {
  claudeAgentsDir,
  claudeFile,
  claudeRulesGlob,
  claudeSkillsDir,
  mainRole,
} from "#metalbrain/runtimes/constants.ts";
import { listLocationGlobs, type LoadedConfig } from "#project/config/index.ts";
import {
  formerWordCapsFile,
  wordCapsFile,
} from "#tools/metalbrain/claude/constants.ts";
import type { File } from "#types/File.ts";

const wordCapsSchema = record(string(), pipe(number(), integer(), minValue(0)));

type WordCaps = Record<string, number>;

function countLoadedWords(text: string): number {
  const trimmed = text.trim();

  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

interface LoadedWords {
  words: number;
  scoped: boolean;
}

async function readLoadedWords(
  { filesystem }: LoadedConfig["context"],
  file: File,
): Promise<LoadedWords> {
  const content = await filesystem.read(file);

  if (content == null) {
    return { words: 0, scoped: false };
  }

  const { body, paths } = parseInstruction(content, file);

  return { words: countLoadedWords(body), scoped: paths !== undefined };
}

async function readStartWords(
  context: LoadedConfig["context"],
  file: File,
): Promise<number> {
  const { words, scoped } = await readLoadedWords(context, file);

  return scoped ? 0 : words;
}

async function listGeneratedRules(config: LoadedConfig): Promise<Set<File>> {
  const resources = await config.resolve("resources");

  const located = resources.get("agents.generatedRules");

  if (located === undefined) {
    return new Set();
  }

  return new Set(
    await config.context.filesystem.glob(listLocationGlobs(located.location)),
  );
}

async function measureScopedRules(config: LoadedConfig): Promise<WordCaps> {
  const { context } = config;

  const generated = await listGeneratedRules(config);

  const rules: WordCaps = {};

  for (const file of await context.filesystem.glob(claudeRulesGlob)) {
    if (generated.has(file)) {
      continue;
    }

    const { words, scoped } = await readLoadedWords(context, file);

    if (!scoped) {
      continue;
    }

    const name = posix.relative(rulesDirectory, file).replace(/\.md$/, "");

    rules[`rule:${name}`] = words;
  }

  return rules;
}

// @debt the main session also loads every skill and agent description through its listings, which no role counts
async function measureRoles(
  context: LoadedConfig["context"],
): Promise<WordCaps> {
  const { filesystem } = context;

  let base = 0;

  const files = [
    claudeFile,
    agentsFile,
    ...(await filesystem.glob(claudeRulesGlob)),
  ];

  for (const file of files) {
    base += await readStartWords(context, file);
  }

  const roles: WordCaps = { [mainRole]: base };

  for (const file of await filesystem.glob(`${claudeAgentsDir}/*.md`)) {
    const words = await readStartWords(context, file);

    roles[`agent:${posix.basename(file, ".md")}`] = base + words;
  }

  for (const file of await filesystem.glob(`${claudeSkillsDir}/*/SKILL.md`)) {
    const words = await readStartWords(context, file);

    roles[`skill:${posix.basename(posix.dirname(file))}`] = base + words;
  }

  return roles;
}

function sortRoles(roles: WordCaps): WordCaps {
  return Object.fromEntries(
    Object.entries(roles).toSorted(([a], [b]) => {
      return a.localeCompare(b);
    }),
  );
}

async function readWordCaps({
  filesystem,
}: LoadedConfig["context"]): Promise<string | undefined> {
  const content = await filesystem.read(wordCapsFile);

  const former = await filesystem.read(formerWordCapsFile);

  if (former == null) {
    return content;
  }

  if (content != null) {
    throw new Error(
      `${formerWordCapsFile} and ${wordCapsFile} both exist: keep the caps in ${wordCapsFile}, then delete ${formerWordCapsFile}`,
    );
  }

  await filesystem.write(wordCapsFile, former);

  await filesystem.remove(formerWordCapsFile);

  return former;
}

/**
 * Caps in `.engrenage/word-caps.json` each Claude role's words loaded
 * at start, and each rule with `paths` sync does not generate, as
 * `rule:<path under the rules directory>`: seeds the file and each missing rule
 * cap, lowers caps and drops gone keys. Does nothing unless `claude` is preferred.
 *
 * @throws {Error} When a role or rule exceeds its word cap, a role has none,
 * or both cap files exist.
 */
export async function checkWordCaps(config: LoadedConfig): Promise<void> {
  const { context } = config;

  const agents = await config.resolve("agents");

  if (agents.preferred?.includes("claude") !== true) {
    return;
  }

  const rules = await measureScopedRules(config);

  const measured = { ...(await measureRoles(context)), ...rules };

  const content = await readWordCaps(context);

  if (content == null) {
    return void (await context.filesystem.write(
      wordCapsFile,
      `${JSON.stringify(sortRoles(measured), null, 2)}\n`,
    ));
  }

  const recorded: WordCaps = validate(
    wordCapsSchema,
    parseJson(content, wordCapsFile),
    wordCapsFile,
  );

  const caps: WordCaps = { ...rules, ...recorded };

  const settled: WordCaps = {};

  const violations: string[] = [];

  for (const [role, words] of Object.entries(measured)) {
    const cap = caps[role];

    if (cap === undefined) {
      violations.push(
        `${role}: ${words} words, no word cap; once the user approved the role, record it as "${role}": ${words}`,
      );

      continue;
    }

    if (words > cap) {
      violations.push(
        `${role}: ${words} words, ${words - cap} over its word cap of ${cap}; cut as many, or raise the cap only on the user's decision`,
      );
    }

    settled[role] = Math.min(words, cap);
  }

  const next = `${JSON.stringify(sortRoles(settled), null, 2)}\n`;

  if (violations.length === 0 && next !== content) {
    await context.filesystem.write(wordCapsFile, next);
  }

  throwViolations(
    `Roles and rules over their word caps in ${wordCapsFile}:`,
    violations,
  );
}
