import { expect, test } from "vitest";

import {
  completionEntry,
  renderDenseEntry,
  styled,
  tableEntry,
  treeEntry,
} from "#nexus/reports/index";

const nodes = [
  {
    label: "root",
    heading: true,
    children: [
      {
        label: "a",
        children: [
          {
            tag: "T-1",
            label: "a1",
            children: [],
          },
        ],
      },
      {
        label: [styled("path", "b")],
        children: [],
      },
    ],
  },
];

test("draws every level of a tree with ruled branches", () => {
  expect(renderDenseEntry(treeEntry(nodes))).toEqual([
    "root:",
    "├─ a",
    "│  └─ T-1 a1",
    "└─ b",
  ]);
});

test("alternates branched and indented levels in a compact tree", () => {
  expect(renderDenseEntry(treeEntry(nodes, { compact: true }))).toEqual([
    "root:",
    "├ a",
    "│ T-1 a1",
    "└ b",
  ]);
});

test("prints fields as child nodes before the children, leaving out those for people", () => {
  expect(
    renderDenseEntry(
      treeEntry([
        {
          tag: "T-1",
          label: "a",
          fields: [
            {
              name: "sites",
              value: { items: ["a.ts:1", "a.ts:2"] },
              role: "reference",
            },
            {
              name: "sites",
              value: { items: ["a.ts:1, 2"] },
              role: "reference",
              audience: "person",
            },
            {
              name: [styled("command", "--why")],
              value: "context",
              role: "content",
              trailer: "repeatable",
            },
          ],
          children: [
            {
              label: "child",
              children: [],
            },
          ],
        },
      ]),
    ),
  ).toEqual([
    "T-1 a",
    "├─ sites:",
    "│  ├─ a.ts:1",
    "│  └─ a.ts:2",
    "├─ --why: context (repeatable)",
    "└─ child",
  ]);
});

test("closes a completion line with the run's total time", () => {
  expect(renderDenseEntry(completionEntry("Done", 2345))).toEqual([
    "Done (2.35s)",
  ]);
});

test("renders nothing for a table without rows", () => {
  expect(
    renderDenseEntry(tableEntry({ columns: [{ align: "start" }], rows: [] })),
  ).toEqual([]);
});
