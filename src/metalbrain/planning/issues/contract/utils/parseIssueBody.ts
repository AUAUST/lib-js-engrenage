import { splitSections, stripCode, stripComments } from "#foundation/markdown";
import { parseIssueReference } from "#foundation/references";
import { textReferenceSource } from "#foundation/references/constants";
import {
  partSeparator,
  roadmapSection,
} from "#metalbrain/planning/issues/contract/constants";
import { parseIssueList } from "#metalbrain/planning/issues/contract/utils/parseIssueList.ts";
import { stripExternalWriteMarker } from "#metalbrain/planning/issues/contract/utils/stripExternalWriteMarker.ts";
import type { ParsedIssueBody } from "#metalbrain/planning/issues/contract/types";

const headerPattern = new RegExp(`^(?:${textReferenceSource})`);
const referencePattern = new RegExp(textReferenceSource, "g");

const roadmapLinePattern = new RegExp(
  String.raw`^(?:${textReferenceSource})(?::\s*(?<rest>.*))?$`,
);

const sectionLinkPattern = /^\[(.*)\]\(#[^)]*\)$/;

function findReferences(text: string) {
  return [...text.matchAll(referencePattern)]
    .filter(([match]) => !match.startsWith("#{"))
    .map(([match]) => parseIssueReference(match))
    .filter((parsed) => parsed !== undefined)
    .map(({ repository, number }) => {
      return { repository, number };
    });
}

function parseSectionNames(text: string) {
  return text
    .split(",")
    .map((section) => {
      const name = section.trim();

      return sectionLinkPattern.exec(name)?.[1] ?? name;
    })
    .filter((name) => name !== "");
}

function parseHeader(line: string): ParsedIssueBody["header"] {
  const [ancestors = "", ...rest] = line.split(partSeparator);

  const text = rest.join(partSeparator);

  const colon = text.indexOf(":");

  const gist = text.slice(colon + 1).trim();

  return {
    ancestors: findReferences(ancestors),
    sections: colon === -1 ? [] : parseSectionNames(text.slice(0, colon)),
    gist: gist === "" ? undefined : gist,
  };
}

function readSections(body: string) {
  return splitSections(body, 2).flatMap(({ name, source }) => {
    if (name === undefined) {
      return [];
    }

    const [, ...content] = source.split("\n");

    return { name, content: stripComments(content.join("\n")).trim() };
  });
}

function parseRoadmapLine(text: string) {
  const [first = ""] = text.split("\n");

  const rest = (
    roadmapLinePattern.exec(first.trim())?.groups?.rest?.trim() ?? ""
  );

  const separator = rest.lastIndexOf(partSeparator);

  if (separator === -1) {
    return { gist: rest, sections: [] };
  }

  return {
    gist: rest.slice(0, separator).trim(),
    sections: parseSectionNames(rest.slice(separator + partSeparator.length)),
  };
}

export function parseIssueBody(body: string): ParsedIssueBody {
  const normalized = stripExternalWriteMarker(body.replaceAll("\r\n", "\n"));
  const [first = ""] = normalized.split("\n", 1);
  const hasHeader = headerPattern.test(first);

  const sections = readSections(
    hasHeader ? normalized.slice(first.length + 1) : normalized,
  );

  const roadmap = sections.find(({ name }) => name === roadmapSection);

  return {
    header: hasHeader ? parseHeader(first) : undefined,
    sections,
    roadmap: roadmap === undefined
      ? []
      : parseIssueList(roadmap.content).items.flatMap((text) => {
          return findReferences(stripCode(text))
            .slice(0, 1)
            .map((reference) => {
              return { ...reference, ...parseRoadmapLine(text) };
            });
        }),
    references: findReferences(stripCode(body)),
  };
}
