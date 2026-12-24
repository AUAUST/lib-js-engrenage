import { posix } from "node:path";

import { array, looseObject, optional, string, union } from "valibot";

import { isString } from "@auaust/toolkit";

import { validate } from "#foundation/options";
import {
  claudeAgentsDir,
  claudeFile,
  claudeRulesGlob,
  claudeSkillsDir,
} from "#metalbrain/claude/constants";
import {
  parseInstruction,
  type LoadReader,
  type ReaderFiles,
} from "#metalbrain/instructions";
import { agentsFile } from "#metalbrain/instructions/constants";
import { skillFileName } from "#metalbrain/runtimes/constants";
import type { Filesystem } from "#metalbrain/files";
import type { RuntimeFiles } from "#metalbrain/runtimes";
import type { File } from "#types";

const agentSchema = looseObject({
  skills: optional(union([string(), array(string())]), []),
});

async function listPreloaded(
  filesystem: Filesystem,
  file: File,
): Promise<readonly string[]> {
  const {
    metadata,
  } = parseInstruction((await filesystem.read(file)) ?? "", file);

  const { skills } = validate(agentSchema, metadata, `${file} frontmatter`);

  return isString(skills)
    ? skills
        .split(",")
        .map((skill) => skill.trim())
        .filter((skill) => skill !== "")
    : skills;
}

/**
 * The files Claude Code loads by itself, an agent getting the session's start
 * files and path rules, its own file and the skills it preloads.
 */
export const listClaudeFiles: RuntimeFiles = async (filesystem) => {
  const start: File[] = [];

  for (const file of [claudeFile, agentsFile]) {
    if (await filesystem.exists(file)) {
      start.push(file);
    }
  }

  const paths: ReaderFiles["paths"][number][] = [];

  for (const file of await filesystem.glob(claudeRulesGlob)) {
    const {
      paths: globs,
    } = parseInstruction((await filesystem.read(file)) ?? "", file);

    if (globs === undefined) {
      start.push(file);
    } else {
      paths.push({ file, globs });
    }
  }

  const skillFiles = await filesystem.glob(
    `${claudeSkillsDir}/*/${skillFileName}`,
  );

  const skills = skillFiles.map((file) => {
    return { name: posix.basename(posix.dirname(file)), file };
  });

  const readers = new Map<LoadReader, ReaderFiles>([
    [
      "session",
      {
        start,
        paths,
        skills,
      },
    ],
  ]);

  for (const file of await filesystem.glob(`${claudeAgentsDir}/*.md`)) {
    const preloaded = new Set(await listPreloaded(filesystem, file));

    readers.set(`agent:${posix.basename(file, ".md")}`, {
      start: [
        ...start,
        file,
        ...skills
          .filter(({ name }) => preloaded.has(name))
          .map((skill) => skill.file),
      ],
      paths,
      skills: [],
    });
  }

  return readers;
};
