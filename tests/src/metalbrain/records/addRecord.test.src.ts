import { describe, expect, test } from "vitest";

import { createFilesystem } from "#foundation/filesystem";
import {
  addRecord,
  createRecordGroup,
  readRecordGroups,
  type GroupedRecordKind,
} from "#metalbrain/records";
import { citeAnything } from "#tests/doubles/citeAnything.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

const notes = {
  name: "notes",
  namespace: "NT",
  location: {
    directory: ".ai/notes",
  },
  fields: {
    subject: { type: "text", description: "the subject" },
    tried: { type: "detail", description: "what was tried" },
  },
  detailLimit: 1,
  wordCap: "note",
} as const satisfies GroupedRecordKind;

describe("record core", () => {
  test("stores and lists an entry of a kind declaring no storage code", async () => {
    const project = createTemporaryProject({});

    const filesystem = createFilesystem(project.root);

    await createRecordGroup(filesystem, notes, "tools", "Tool notes.");

    const id = await addRecord(
      filesystem,
      notes,
      "tools",
      { subject: "A note", tried: ["one"] },
      { wordCap: 50, citations: citeAnything },
    );

    expect(id).toMatch(/^NT-[\da-f]{6}$/u);

    const [group] = await readRecordGroups(filesystem, notes);

    expect(group).toMatchObject({
      name: "tools",
      kind: "parsed",
      entries: [
        {
          valid: true,
          entry: {
            id,
            subject: "A note",
            tried: "one",
          },
        },
      ],
    });
  });
});
