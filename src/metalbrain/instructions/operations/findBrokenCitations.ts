import { posix } from "node:path";

import { listCodeRanges, type NamedSection } from "#foundation/markdown";
import {
  agentsFile,
  mainSharedDirectory,
  rulesDirectory,
} from "#metalbrain/instructions/constants";
import type { BrokenCitation } from "#metalbrain/instructions/types";
import type { Directory, File } from "#types";

const gap = String.raw`[^\S\n]*(?:\n[^\S\n]*)?`;

const space = String.raw`(?:[^\S\n]+(?:\n[^\S\n]*)?|\n[^\S\n]*)`;

const wordStart = String.raw`(?<![\p{L}\p{N}_-])`;

const wordEnd = String.raw`(?![\p{L}\p{N}_])`;

const name = String.raw`[\p{L}\p{N}][\p{L}\p{N}_-]*`;

const quotedName = `(?:\`${name}\`|${name})`;

const markers = /§(?=\p{L})|›/gu;

const fileQualifier = new RegExp(`\`([^\`\\s]+\\.md)\`(?:['’]s)?${gap}$`, "u");

const kindQualifier = new RegExp(
  `${wordStart}(${quotedName})${space}(rule|skill)s?(?:['’]s)?${gap}$`,
  "iu",
);

const wordQualifier = new RegExp(`${wordStart}(${name})${space}$`, "u");

const siblingLink = new RegExp(`^${gap}(?:,|,?${space}(?:and|or))${gap}$`, "u");

const unreadLink = /^[^.;()§`]*$/u;

const skillMentions = new RegExp(
  `${wordStart}the${space}(${quotedName}(?:,${space}${quotedName})*(?:,?${space}and${space}${quotedName})?)${space}skills?${wordEnd}`,
  "giu",
);

const ruleMentions = new RegExp(
  String.raw`${wordStart}the${space}([\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)+)${space}rules?${wordEnd}`,
  "giu",
);

const nameSeparator = new RegExp(`,?${space}and${space}|,${space}`, "u");

const fileName = /^[\w.-]*[a-z][\w.-]*\.md$/u;

const filePath = /^[\w.-]+(?:\/[\w.-]+)+\.md$/u;

const qualifierReach = 200;

const excerptBefore = 32;

const excerptAfter = 40;

interface Target {
  readonly files: readonly File[];
  readonly missing: string;
}

interface Pool {
  readonly sections: readonly NamedSection[];
  readonly place: string;
}

interface Found {
  readonly end: number;
  readonly pool: Pool;
  readonly nested: Pool;
}

function getNamePattern(section: string): string {
  return section
    .split(/\s+/u)
    .map((word) => RegExp.escape(word))
    .join(space);
}

function listNested(
  sections: readonly NamedSection[],
  { start, end }: NamedSection,
): readonly NamedSection[] {
  return sections.filter((section) => {
    return section.start > start && section.end <= end;
  });
}

/**
 * Finds the longest section name the text from `offset` starts with.
 */
function findCited(
  text: string,
  offset: number,
  pool: Pool,
): Found | undefined {
  const start = text.slice(offset, offset + qualifierReach).trimStart();

  let end = -1;
  let cited: NamedSection[] = [];

  for (const section of pool.sections) {
    const [word = ""] = section.name.split(/\s/u, 1);

    if (!start.startsWith(word)) {
      continue;
    }

    const pattern = new RegExp(
      `${gap}${getNamePattern(section.name)}${wordEnd}`,
      "uy",
    );

    pattern.lastIndex = offset;

    if (!pattern.test(text) || pattern.lastIndex < end) {
      continue;
    }

    if (pattern.lastIndex > end) {
      end = pattern.lastIndex;
      cited = [];
    }

    cited.push(section);
  }

  const [first] = cited;

  return first === undefined
    ? undefined
    : {
        end,
        pool,
        nested: {
          sections: cited.flatMap((section) => {
            return listNested(pool.sections, section);
          }),
          place: `"${first.name}" in ${pool.place}`,
        },
      };
}

/**
 * Finds the longest section name `before` ends with.
 */
function findPreceding(before: string, pool: Pool): Pool | undefined {
  const [longest] = pool.sections
    .filter((section) => {
      return new RegExp(
        `${wordStart}${getNamePattern(section.name)}${gap}$`,
        "u",
      ).test(before);
    })
    .toSorted((left, right) => right.name.length - left.name.length);

  return longest === undefined
    ? undefined
    : {
        sections: listNested(pool.sections, longest),
        place: `"${longest.name}" in ${pool.place}`,
      };
}

// @debt reads the citation grammar and resolves its targets in one pass, since a section name ends only where its target says; a `<name> §<section>` whose skill is gone reads as a bare `§`
/**
 * Finds the citations of an instruction file whose file, skill, rule or section
 * does not exist. A section is cited when the text after `§` or `›` starts with
 * its name; a bare `§` reads the file, then its skill.
 */
export async function findBrokenCitations({
  file,
  text,
  skills,
  readSections,
}: {
  file: File;
  /**
   * Content of the file, what cites nothing blanked.
   */
  text: string;
  /**
   * Directory holding one directory per installed skill.
   */
  skills: Directory | undefined;
  /**
   * The named sections of a project file, `undefined` when it does not exist.
   */
  readSections(file: File): Promise<readonly NamedSection[] | undefined>;
}): Promise<readonly BrokenCitation[]> {
  const spans = listCodeRanges(text).filter(({ kind }) => kind === "span");

  const broken = new Map<string, BrokenCitation>();

  const isInSkill = skills !== undefined && file.startsWith(`${skills}/`);

  const skillFile = isInSkill
    ? getSkillFile(file.slice(skills.length + 1).split("/", 1)[0] ?? "")
    : undefined;

  function getSkillFile(skill: string): File {
    return `${skills}/${skill}/SKILL.md`;
  }

  function report(offset: number, problem: string) {
    const line = text.slice(0, offset).split("\n").length;

    const citation = text
      .slice(Math.max(0, offset - excerptBefore), offset + excerptAfter)
      .replaceAll(/\s+/gu, " ")
      .trim();

    const key = `${line} ${problem}`;

    if (!broken.has(key)) {
      broken.set(key, {
        line,
        citation,
        problem,
      });
    }
  }

  function getFileTarget(path: string): Target {
    const beside = posix.join(posix.dirname(file), path);

    return {
      files: [beside, path],
      missing: `no file ${path}${beside === path ? "" : ` beside it or at the project root`}`,
    };
  }

  function getNamedTarget(kind: string, quoted: string): Target | undefined {
    const named = quoted.replaceAll("`", "").toLowerCase();

    if (kind === "skill") {
      return skills === undefined
        ? undefined
        : { files: [getSkillFile(named)], missing: `no skill "${named}"` };
    }

    return {
      files: [`${rulesDirectory}/${named}.md`],
      missing: `no rule "${named}"`,
    };
  }

  async function openFirst({ files }: Target): Promise<Pool | undefined> {
    for (const candidate of files) {
      const sections = await readSections(candidate);

      if (sections !== undefined) {
        return { sections, place: candidate };
      }
    }
  }

  async function checkTarget(offset: number, target: Target | undefined) {
    if (target !== undefined && (await openFirst(target)) === undefined) {
      report(offset, target.missing);
    }
  }

  function findTarget(before: string): Target | undefined {
    const path = fileQualifier.exec(before)?.[1];

    if (path !== undefined) {
      return getFileTarget(path);
    }

    const [, named, kind] = kindQualifier.exec(before) ?? [];

    return named === undefined || kind === undefined
      ? undefined
      : getNamedTarget(kind.toLowerCase(), named);
  }

  async function listOwnPools(before: string): Promise<readonly Pool[]> {
    const word = wordQualifier.exec(before)?.[1]?.toLowerCase();

    const named = word === undefined || skills === undefined
      ? undefined
      : await openFirst({ files: [getSkillFile(word)], missing: "" });

    if (named !== undefined) {
      return [named];
    }

    const pools: Pool[] = [];

    for (const own of new Set([file, skillFile ?? file])) {
      const sections = await readSections(own);

      if (sections !== undefined) {
        pools.push({ sections, place: own });
      }
    }

    return pools;
  }

  async function checkSections() {
    let last: Found | { readonly failed: number } | undefined;

    for (const { 0: marker, index } of text.matchAll(markers)) {
      if (
        spans.some(({ start, end }) => {
          return index >= start && index < end;
        })
      ) {
        continue;
      }

      const before = text.slice(Math.max(0, index - qualifierReach), index);

      let pools: readonly Pool[] = [];

      if (marker === "›" && last !== undefined && "end" in last) {
        const link = text.slice(last.end, index);

        if (link.trim() === "") {
          pools = [last.nested];
        } else if (siblingLink.test(link)) {
          pools = [last.pool];
        }
      }

      if (pools.length === 0) {
        const target = findTarget(before);

        if (target !== undefined) {
          const opened = await openFirst(target);

          if (opened === undefined) {
            report(index, target.missing);

            last = { failed: index };

            continue;
          }

          pools = [opened];
        } else if (marker === "§") {
          pools = await listOwnPools(before);
        } else if (
          last !== undefined &&
          "failed" in last &&
          unreadLink.test(text.slice(last.failed + 1, index))
        ) {
          continue;
        } else {
          const agents = (await readSections(agentsFile)) ?? [];

          const section = findPreceding(before, {
            sections: agents,
            place: agentsFile,
          });

          if (section === undefined) {
            report(
              index,
              `no file, rule, skill or ${agentsFile} section named before ›`,
            );

            last = { failed: index };

            continue;
          }

          pools = [section];
        }
      }

      const [cited] = pools
        .flatMap((pool) => {
          return findCited(text, index + 1, pool) ?? [];
        })
        .toSorted((left, right) => right.end - left.end);

      if (cited === undefined) {
        report(
          index,
          `no such section in ${pools.map(({ place }) => place).join(" or ")}`,
        );
      }

      last = cited ?? { failed: index };
    }
  }

  async function checkMentions() {
    for (const { 1: names = "", index } of text.matchAll(skillMentions)) {
      for (const named of names.split(nameSeparator)) {
        await checkTarget(index, getNamedTarget("skill", named));
      }
    }

    for (const { 1: named = "", index } of text.matchAll(ruleMentions)) {
      await checkTarget(index, getNamedTarget("rule", named));
    }

    const directories = [
      rulesDirectory,
      mainSharedDirectory,
      ...(skills === undefined ? [] : [skills]),
    ];

    for (const { start, end } of spans) {
      const cited = text.slice(start, end).replaceAll("`", "").trim();

      const isInstruction = filePath.test(cited)
        ? directories.some((directory) => cited.startsWith(`${directory}/`))
        : isInSkill && fileName.test(cited);

      if (isInstruction) {
        await checkTarget(start, getFileTarget(cited));
      }
    }
  }

  await checkSections();

  await checkMentions();

  return [...broken.values()].toSorted((left, right) => {
    return left.line - right.line;
  });
}
