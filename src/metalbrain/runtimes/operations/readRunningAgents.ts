import { readdir } from "node:fs/promises";

import { object, string } from "valibot";

import {
  isMissingError,
  readTextFile,
  resolveWithin,
} from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { parseAgentRunFile } from "#metalbrain/runtimes/utils/parseAgentRunFile.ts";
import type { Directory, File } from "#types";

const markerSchema = object({
  role: string(),
  transcript: string(),
});

async function listMarkers(
  directory: Directory,
): Promise<readonly { file: string; agent: string }[]> {
  let files: readonly string[];

  try {
    files = await readdir(directory);
  } catch (error) {
    if (isMissingError(error)) {
      return [];
    }

    throw error;
  }

  return files
    .map((file) => {
      return { file, agent: parseAgentRunFile(file, "running") };
    })
    .filter((marker): marker is { file: string; agent: string } => {
      return marker.agent !== undefined;
    });
}

async function readMarker(
  path: File,
): Promise<{ role: string; transcript: File } | undefined> {
  const content = await readTextFile(path);

  return content === undefined
    ? undefined
    : validate(markerSchema, parseJson(content, path), path);
}

export async function readRunningAgents(
  directory: Directory,
): Promise<readonly { agent: string; role: string; transcript: File }[]> {
  const files = await listMarkers(directory);

  const markers = await Promise.all(
    files.map(async ({ file, agent }) => {
      const marker = await readMarker(resolveWithin(directory, file));

      return marker === undefined ? undefined : { agent, ...marker };
    }),
  );

  return markers.filter((marker) => marker !== undefined);
}
