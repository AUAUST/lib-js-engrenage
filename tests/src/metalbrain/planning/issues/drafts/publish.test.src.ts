import { existsSync, mkdirSync, readFileSync, symlinkSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { format } from "prettier";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { program } from "@auaust/extendo";
import { runProgram } from "@auaust/extendo/engine";
import { isString } from "@auaust/toolkit";
import { max } from "@auaust/toolkit/math";

import { externalWritePrefix } from "#metalbrain/planning/issues/contract/constants";
import { renderExternalWriteMarker } from "#metalbrain/planning/issues/contract/utils/renderExternalWriteMarker.ts";
import { checkIssues } from "#metalbrain/planning/issues/drafts/operations/checkIssues.ts";
import { claimIssues } from "#metalbrain/planning/issues/drafts/operations/claimIssues.ts";
import { publishIssues } from "#metalbrain/planning/issues/drafts/operations/publishIssues.ts";
import { releaseIssues } from "#metalbrain/planning/issues/drafts/operations/releaseIssues.ts";
import { readIssue } from "#metalbrain/planning/issues/reads/operations/readIssue.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { workflowTimeout } from "#tests/constants.ts";
import { citeAnything } from "#tests/doubles/citeAnything.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadPlanningHost } from "#tools/metalbrain/operations/loadPlanningHost.ts";

import metalbrain from "#bin/metalbrain";

// @debt fixed budget for cold module loading and whole-project work under machine load (BL-adfd1d)
vi.setConfig({ testTimeout: workflowTimeout });

type MockRepository = "app" | "toolkit";

interface MockIssue {
  repository: MockRepository;
  number: number;
  title: string;
  body: string;
  type: string;
  state: "open" | "closed";
  labels: string[];
  fields: Map<string, string | string[]>;
  subIssues: number[];
  toolkitSubIssues: number[];
  blockedBy: number[];
  comments: MockComment[];
}

interface MockComment {
  id: number;
  body: string;
}

function entity(id: number, name: string) {
  return {
    id,
    nodeId: `N${id}`,
    name,
    description: null,
  };
}

function type(id: number, name: string, pinnedFields: readonly string[]) {
  return {
    ...entity(id, name),
    nodeId: `T-${name}`,
    enabled: true,
    pinnedFields,
  };
}

function option(name: string) {
  return {
    id: 0,
    name,
    description: null,
  };
}

const fieldNames = new Map([
  [21, "Blockers"],
  [22, "Nature"],
  [23, "Defect"],
]);

const snapshot = {
  repositories: {
    app: {
      repository: "AUAUST/app",
      id: 3,
      nodeId: "R",
      labels: [],
    },
    toolkit: {
      repository: "AUAUST/toolkit",
      id: 5,
      nodeId: "R2",
      labels: [],
    },
  },
  organizations: {
    AUAUST: {
      types: [
        type(1, "Plan", ["Blockers"]),
        type(2, "Segment", ["Blockers"]),
        type(3, "Task", ["Blockers", "Nature"]),
        type(4, "Problem", ["Blockers", "Defect"]),
        type(5, "Idea", ["Blockers", "Nature"]),
      ],
      fields: [
        {
          ...entity(21, "Blockers"),
          dataType: "multi_select",
          options: [option("Drafting"), option("Delayed")],
        },
        {
          ...entity(22, "Nature"),
          dataType: "single_select",
          options: [option("Feature"), option("Chore")],
        },
        {
          ...entity(23, "Defect"),
          dataType: "single_select",
          options: [option("Bug")],
        },
      ],
    },
  },
};

const planBody = `## Compass

g

## Roadmap

1. #11: the segment · [Compass](#compass), done
   - #13
2. #12: the task

## Decisions

- d

## Done when

- d`;

const taskBody = `#10 · Compass: the extra

## Context

c

## Done when

- Done.

## Tests

- t → passes`;

const foreignTests = "\n\n## Tests\n\n- t → passes";

const segmentDoneWhen = "## Done when\n\n- The later items can start.";

let issues: Map<number, MockIssue>;
let toolkitIssues: Map<number, MockIssue>;
let requests: string[];
let links: Record<string, unknown>[];
let failing: string | undefined;
let commentIds: number;

function createIssue(number: number, values: Partial<MockIssue>): MockIssue {
  const type = values.type ?? "Task";

  return {
    repository: "app",
    number,
    title: `Issue ${number}`,
    body: taskBody,
    type,
    state: "open",
    labels: [],
    fields: new Map(type === "Task" ? [["Nature", "Feature"]] : []),
    subIssues: [],
    toolkitSubIssues: [],
    blockedBy: [],
    comments: [],
    ...values,
  };
}

function store(repository: MockRepository) {
  return repository === "app" ? issues : toolkitIssues;
}

function findIssue(number: number, repository: MockRepository = "app") {
  const issue = store(repository).get(number);

  if (issue === undefined) {
    throw new Error(`no mock issue ${repository}#${number}`);
  }

  return issue;
}

function renderIssue(issue: MockIssue) {
  return {
    id: (issue.repository === "app" ? 1000 : 2000) + issue.number,
    node_id: `${issue.repository === "app" ? "I" : "J"}${issue.number}`,
    number: issue.number,
    repository_url: `https://api.github.com/repos/AUAUST/${issue.repository}`,
    title: issue.title,
    body: issue.body,
    state: issue.state,
    state_reason: null,
    type: {
      name: issue.type,
    },
    labels: issue.labels.map((name) => {
      return { name };
    }),
    comments: issue.comments.length,
    sub_issues_summary: {
      total: issue.subIssues.length + issue.toolkitSubIssues.length,
    },
    issue_dependencies_summary: {
      total_blocked_by: issue.blockedBy.length,
    },
    issue_field_values: renderFields(issue),
  };
}

function renderFields(issue: MockIssue) {
  return [...issue.fields].map(([name, value]) => {
    return isString(value)
      ? {
          issue_field_name: name,
          value: 1,
          single_select_option: { name: value },
        }
      : {
          issue_field_name: name,
          value: null,
          multi_select_options: value.map((entry) => {
            return { name: entry };
          }),
        };
  });
}

function renderComment({ id, body }: MockComment) {
  return {
    id,
    user: { login: "ana" },
    created_at: "2026-12-02T10:00:00Z",
    body,
  };
}

function respond(data: unknown, status = 200) {
  return new Response(data === undefined ? null : JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function readBody(init: RequestInit): Record<string, unknown> {
  return isString(init.body) ? JSON.parse(init.body) : {};
}

function toNumber(id: unknown) {
  return Number(id) - 1000;
}

function route(method: string, path: string, body: Record<string, unknown>) {
  if (method === "POST" && path === "/graphql") {
    const variables = body.variables as Record<string, string>;

    findIssue(
      Number(variables.issueId?.slice(1)),
      variables.issueId?.startsWith("J") ? "toolkit" : "app",
    ).type = (
      variables.issueTypeId?.slice(2) ?? ""
    );

    return respond({
      data: {},
    });
  }

  const edited = /^\/repos\/AUAUST\/(?:app|toolkit)\/issues\/comments\/(\d+)$/.exec(
    path,
  )?.[1];

  if (method === "PATCH" && edited !== undefined) {
    const comment = [...issues.values(), ...toolkitIssues.values()]
      .flatMap(({ comments }) => comments)
      .find(({ id }) => id === Number(edited));

    if (comment === undefined) {
      return respond({ message: "Not Found" }, 404);
    }

    comment.body = String(body.body);

    return respond(renderComment(comment));
  }

  const created = /^\/repos\/AUAUST\/(app|toolkit)\/issues$/.exec(path)?.[1];

  if (method === "POST" && created !== undefined) {
    const repository = created as MockRepository;

    const number = max(0, ...store(repository).keys()) + 1;

    const issue = createIssue(number, {
      repository,
      title: String(body.title),
      type: String(body.type),
      body: "",
    });

    store(repository).set(number, issue);

    return respond(renderIssue(issue), 201);
  }

  const [
    ,
    repository = "app",
    number = "",
    rest = "",
  ] = /^\/repos\/AUAUST\/(app|toolkit)\/issues\/(\d+)(.*)$/.exec(path) ?? [];

  const issue = findIssue(Number(number), repository as MockRepository);

  switch (`${method} ${rest.replace(/\/\d+$/, "/:id")}`) {
    case "GET ": {
      return respond(renderIssue(issue));
    }

    case "PATCH ": {
      issue.title = String(body.title);
      issue.body = String(body.body);

      issue.labels = (body.labels as string[] | undefined) ?? issue.labels;

      issue.state = (
        (body.state as MockIssue["state"] | undefined) ?? issue.state
      );

      return respond(renderIssue(issue));
    }

    case "GET /comments": {
      return respond(issue.comments.map(renderComment));
    }

    case "POST /comments": {
      commentIds += 1;

      const comment = { id: commentIds, body: String(body.body) };

      issue.comments.push(comment);

      return respond(renderComment(comment), 201);
    }

    case "GET /issue-field-values": {
      return respond(renderFields(issue));
    }

    case "POST /issue-field-values": {
      for (const { field_id, value } of body.issue_field_values as {
        field_id: number;
        value: string | string[];
      }[]) {
        issue.fields.set(fieldNames.get(field_id) ?? "", value);
      }

      return respond([]);
    }

    case "DELETE /issue-field-values/:id": {
      issue.fields.delete(fieldNames.get(Number(rest.split("/").at(-1))) ?? "");

      return respond(undefined, 204);
    }

    case "GET /sub_issues": {
      return respond([
        ...issue.subIssues.map((child) => renderIssue(findIssue(child))),
        ...issue.toolkitSubIssues.map((child) => {
          return renderIssue(findIssue(child, "toolkit"));
        }),
      ]);
    }

    case "POST /sub_issues": {
      links.push(body);

      const child = Number(body.sub_issue_id);

      if (child > 2000) {
        issue.toolkitSubIssues.push(child - 2000);
      } else {
        issue.subIssues.push(toNumber(child));
      }

      return respond(renderIssue(issue), 201);
    }

    case "DELETE /sub_issue": {
      const child = toNumber(body.sub_issue_id);

      issue.subIssues = issue.subIssues.filter((entry) => entry !== child);

      return respond(renderIssue(issue));
    }

    case "PATCH /sub_issues/priority": {
      const child = toNumber(body.sub_issue_id);

      issue.subIssues = issue.subIssues.filter((entry) => entry !== child);

      const index = body.after_id === undefined
        ? issue.subIssues.indexOf(toNumber(body.before_id))
        : issue.subIssues.indexOf(toNumber(body.after_id)) + 1;

      issue.subIssues.splice(index, 0, child);

      return respond(renderIssue(issue));
    }

    case "GET /parent": {
      const parent = [...issues.values()].find((candidate) => {
        return (
          issue.repository === "app"
            ? candidate.subIssues
            : candidate.toolkitSubIssues
        ).includes(issue.number);
      });

      return parent === undefined
        ? respond({ message: "Not Found" }, 404)
        : respond(renderIssue(parent));
    }

    case "POST /dependencies/blocked_by": {
      return respond(renderIssue(issue), 201);
    }

    case "GET /dependencies/blocked_by": {
      return respond(
        issue.blockedBy.map((blocker) => {
          return renderIssue(findIssue(blocker));
        }),
      );
    }

    default: {
      throw new Error(`no mock route ${method} ${path}`);
    }
  }
}

beforeEach(() => {
  vi.stubEnv("GH_TOKEN", "t");

  requests = [];
  links = [];
  failing = undefined;
  commentIds = 0;

  issues = new Map([
    [
      10,
      createIssue(10, {
        type: "Plan",
        body: planBody,
        subIssues: [11, 12],
      }),
    ],
    [
      11,
      createIssue(11, {
        type: "Segment",
        body: `#10 · Compass: the segment\n\n${segmentDoneWhen}`,
        subIssues: [13],
      }),
    ],
    [12, createIssue(12, {})],
    [13, createIssue(13, {})],
  ]);

  toolkitIssues = new Map([
    [
      45,
      createIssue(45, {
        repository: "toolkit",
        body: taskBody.replace("#10 · ", ""),
      }),
    ],
  ]);

  vi.stubGlobal(
    "fetch",
    vi.fn((url: string, init: RequestInit) => {
      const { pathname } = new URL(url);

      const method = init.method ?? "GET";

      const request = `${method} ${pathname}`;

      requests.push(request);

      if (request === failing) {
        return Promise.resolve(respond({ message: "Server Error" }, 500));
      }

      return Promise.resolve(route(method, pathname, readBody(init)));
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();

  vi.unstubAllGlobals();
});

function createProject(files: Record<string, string> = {}) {
  return createTemporaryProject({
    "package.json": JSON.stringify({
      name: "@auaust/app",
      type: "module",
      repository: "github:AUAUST/app",
      dependencies: { "@auaust/toolkit": "1.0.0" },
    }),
    "node_modules/@auaust/toolkit/package.json": JSON.stringify({
      name: "@auaust/toolkit",
      repository: "github:AUAUST/toolkit",
    }),
    ".config/metalbrain/github.json": JSON.stringify(snapshot),
    ...files,
  }).root;
}

function read(root: string, file: string) {
  return readFileSync(join(root, ".ai/issues", file), "utf-8");
}

function listIssueFiles(root: string, files: readonly string[]) {
  return files.filter((file) => existsSync(join(root, ".ai/issues", file)));
}

function withResplit(draft: string, reason: string) {
  return draft.replace(/^---\n/, () => `---\nresplit: ${reason}\n`);
}

async function claimEdited(
  stems: readonly string[],
  stem: string,
  from: string,
  to: string,
  resplit?: string,
) {
  const root = createProject();

  const config = await loadConfig(root);

  await claimIssues(await loadPlanningHost(config), stems);

  const draft = read(root, `${stem}.draft.md`).replace(from, () => to);

  await config.context.filesystem.write(
    `.ai/issues/${stem}.draft.md`,
    resplit === undefined ? draft : withResplit(draft, resplit),
  );

  await config.context.filesystem.flush();

  return { root, config };
}

const extraDraft = `---
title: Extra
type: Task
Nature: Feature
---

${taskBody.replace("#10 · ", "")}
`;

async function claimPlanWithExtra(root: string, resplit?: string) {
  const config = await loadConfig(root);

  const { filesystem } = config.context;

  await claimIssues(await loadPlanningHost(config), ["10"]);

  const draft = read(root, "10.draft.md");

  const edited = draft.replace(
    '  - ref: "#12"',
    '  - ref: "#{new-extra}"\n    gist: the extra\n    sections: []\n  - ref: "#12"',
  );

  await filesystem.write(
    ".ai/issues/10.draft.md",
    resplit === undefined ? edited : withResplit(edited, resplit),
  );

  await filesystem.write(".ai/issues/new-extra.draft.md", extraDraft);

  await filesystem.flush();
}

function createFormattedProject() {
  const root = createProject({
    "package.json": JSON.stringify({
      name: "@auaust/app",
      type: "module",
      repository: "github:AUAUST/app",
      dependencies: { "@auaust/toolkit": "1.0.0" },
      devDependencies: { prettier: "*" },
    }),
  });

  const prettier = join(root, "node_modules/prettier");

  mkdirSync(dirname(prettier), { recursive: true });

  symlinkSync(
    dirname(fileURLToPath(import.meta.resolve("prettier/package.json"))),
    prettier,
  );

  return root;
}

const tableBody = taskBody.replace(
  "\n\nc\n",
  "\n\n| Name | Value |\n|---|---|\n| a | b |\n",
);

async function claimTable(root: string, remote: string | undefined) {
  findIssue(13).body = tableBody;

  const config = await loadConfig(root);

  const { filesystem } = config.context;

  await claimIssues(await loadPlanningHost(config), ["13"]);

  await filesystem.write(
    ".ai/issues/13.md",
    await format(read(root, "13.md"), { parser: "markdown" }),
  );

  await filesystem.write(
    ".ai/issues/13.draft.md",
    read(root, "13.draft.md").replace("- Done.", "- Done more."),
  );

  await filesystem.flush();

  if (remote !== undefined) {
    findIssue(13).body = tableBody.replace("- t", () => remote);
  }

  return publishIssues(
    await loadPlanningHost(await loadConfig(root)),
    citeAnything,
    ["13"],
  );
}

describe("claimIssues and publishIssues", () => {
  test("keeps the first draft of a claim, formatted, when the second fails", async () => {
    const root = createFormattedProject();

    findIssue(13).body = tableBody;

    failing = "GET /repos/AUAUST/app/issues/10";

    await expect(
      claimIssues(await loadPlanningHost(await loadConfig(root)), ["13", "10"]),
    ).rejects.toThrow("Server Error");

    expect(read(root, "13.draft.md")).toContain("| ---- | ----- |");

    expect(listIssueFiles(root, ["10.md", "10.draft.md"])).toEqual([]);
  });

  test("claims a Plan's roadmap into subIssues and publishes it back unchanged", async () => {
    const root = createProject();

    await claimIssues(await loadPlanningHost(await loadConfig(root)), ["10"]);

    expect(read(root, "10.md")).toBe(`---
title: Issue 10
type: Plan
labels: []
Blockers: []
subIssues:
  - ref: "#11"
    gist: the segment
    sections:
      - Compass
      - done
  - ref: "#12"
    gist: the task
    sections: []
blockedBy: []
state: open
---

${planBody}
`);

    const draft = read(root, "10.draft.md");

    expect(draft).toContain(`subIssues:
  - ref: "#11"
    gist: the segment
    sections:
      - Compass
      - done
  - ref: "#12"
    gist: the task
    sections: []`);

    expect(draft).not.toContain("## Roadmap");

    expect(findIssue(10).fields.get("Blockers")).toEqual(["Drafting"]);

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10"],
    );

    expect({ lines, passed }).toEqual({
      lines: ["10: published as #10"],
      passed: true,
    });

    expect(findIssue(10).body).toBe(planBody);

    expect(findIssue(10).fields.has("Blockers")).toBe(false);

    expect(listIssueFiles(root, ["10.md", "10.draft.md"])).toEqual([]);
  });

  test("creates a new Task listed in a claimed Plan at its position without a resplit reason and deletes all four files", async () => {
    const root = createProject();

    await claimPlanWithExtra(root);

    requests = [];

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10", "new-extra"],
    );

    expect(passed).toBe(true);

    expect(lines.slice(-2)).toEqual([
      "10: published as #10",
      "new-extra: published as #14",
    ]);

    expect(requests).not.toContain("POST /graphql");

    expect(findIssue(10).subIssues).toEqual([11, 14, 12]);

    expect(findIssue(10).body).toContain("2. #14: the extra\n3. #12: the task");

    expect(findIssue(10).body).not.toContain("## Re-split log");

    expect(findIssue(14)).toMatchObject({
      title: "Extra",
      type: "Task",
      body: taskBody,
      fields: new Map([["Nature", "Feature"]]),
    });

    expect(
      listIssueFiles(root, [
        "10.md",
        "10.draft.md",
        "14.md",
        "14.draft.md",
        "new-extra.draft.md",
      ]),
    ).toEqual([]);
  });

  async function claimIdeaAsProblem(root: string) {
    const config = await loadConfig(root);

    issues.set(
      20,
      createIssue(20, {
        type: "Idea",
        body: "## Context\n\nc",
      }),
    );

    await claimIssues(await loadPlanningHost(config), ["20"]);

    await config.context.filesystem.write(
      ".ai/issues/20.draft.md",
      read(root, "20.draft.md")
        .replace("type: Idea", "type: Problem\nDefect: Bug")
        .replace(/^Nature:.*\n/m, ""),
    );

    await config.context.filesystem.flush();

    return config;
  }

  test("publishes a claimed Idea retyped to a Problem with the new type's fields only", async () => {
    const config = await claimIdeaAsProblem(createProject());

    requests = [];

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(config),
      citeAnything,
      ["20"],
    );

    expect(passed).toBe(true);

    expect(lines).toContain("20: published as #20");

    expect(requests).toContain("POST /graphql");

    expect(findIssue(20).type).toBe("Problem");

    expect(findIssue(20).fields.get("Defect")).toBe("Bug");
  });

  test("keeps a key the draft removed when GitHub changed it since the claim", async () => {
    const config = await claimIdeaAsProblem(createProject());

    findIssue(20).fields.set("Nature", "Feature");

    await expect(
      publishIssues(await loadPlanningHost(config), citeAnything, ["20"]),
    ).rejects.toThrow(/"Nature" is not a key of a Problem manifest/);
  });

  test("stops naming the issue and the key changed both in the draft and on GitHub", async () => {
    const {
      config,
    } = await claimEdited(["10"], "10", "title: Issue 10", "title: Local");

    findIssue(10).title = "Remote";

    requests = [];

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(config),
      citeAnything,
      ["10"],
    );

    expect(passed).toBe(false);

    expect(lines).toEqual([
      expect.stringMatching(
        /^10: `title` changed both in the draft and on GitHub since the claim/,
      ),
    ]);

    expect(
      requests.filter((request) => {
        return !request.startsWith("GET");
      }),
    ).toEqual([]);
  });

  async function claimTaskWithoutChild(resplit?: string) {
    issues.set(12, { ...findIssue(12), subIssues: [20] });

    issues.set(
      20,
      createIssue(20, { body: taskBody.replace("#10 · ", "#10 › #12 · ") }),
    );

    const { root, config } = await claimEdited(
      ["12", "20"],
      "12",
      'subIssues:\n  - "#20"',
      "subIssues: []",
      resplit,
    );

    await config.context.filesystem.write(
      ".ai/issues/20.draft.md",
      read(root, "20.draft.md").replace("Compass: the extra\n\n", ""),
    );

    await config.context.filesystem.flush();

    requests = [];

    return publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["12", "20"],
    );
  }

  test("fails a claimed issue removing a published child without a resplit reason before any write", async () => {
    const { lines, passed } = await claimTaskWithoutChild();

    expect({ lines, passed }).toEqual({
      lines: [
        "12: removes a published child from its `subIssues` without a reason: set `resplit:` to why, which publish logs in the Plan's `Re-split log` comment",
      ],
      passed: false,
    });

    expect(requests.filter((request) => !request.startsWith("GET"))).toEqual(
      [],
    );
  });

  test("fails a resplit reason on a claimed issue only gaining a new child before any write", async () => {
    const root = createProject();

    await claimPlanWithExtra(root, "the extra splits off the task");

    requests = [];

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10", "new-extra"],
    );

    expect({ lines, passed }).toEqual({
      lines: [
        "10: sets `resplit` but neither removes a published child from its `subIssues` nor moves the published issue to another parent: remove it",
      ],
      passed: false,
    });

    expect(requests.filter((request) => !request.startsWith("GET"))).toEqual(
      [],
    );
  });

  test("adds a re-split to a Plan outside the set in its one re-split log comment across publishes", async () => {
    const first = await claimTaskWithoutChild("the step folds into the task");

    expect(first).toMatchObject({ passed: true });

    expect(findIssue(12).subIssues).toEqual([]);

    expect(findIssue(10).body).toBe(planBody);

    const second = await claimTaskWithoutChild("the step folds again");

    expect(second).toMatchObject({ passed: true });

    expect(findIssue(10).comments).toEqual([
      {
        id: 1,
        body: expect.stringMatching(
          /^Re-split log\n\n- \d{4}-\d{2}-\d{2} · #12: the step folds into the task\n- \d{4}-\d{2}-\d{2} · #12: the step folds again$/,
        ),
      },
    ]);
  });

  test("writes no log comment when publish fails before any write", async () => {
    const comment = {
      id: 7,
      body: "Re-split log\n\n- 2026-11-01 · #11: earlier",
    };

    findIssue(10).comments.push(comment);

    const { passed } = await claimTaskWithoutChild();

    expect(passed).toBe(false);

    expect(findIssue(10).comments).toEqual([comment]);

    expect(
      requests.filter((request) => {
        return /^(?:POST|PATCH) .*\/comments/.test(request);
      }),
    ).toEqual([]);
  });

  test("moves a republished Plan's Re-split log section into its re-split log comment", async () => {
    const legacy = "- 2026-11-01 · #11: earlier";

    findIssue(10).body = planBody.replace(
      "\n\n## Done when",
      () => `\n\n## Re-split log\n\n${legacy}\n\n## Done when`,
    );

    findIssue(10).comments.push({
      id: 7,
      body: "Re-split log\n\n- 2026-11-20 · #12: later",
    });

    const root = createProject();

    const check = await checkIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10"],
      "worker",
    );

    expect(check).toMatchObject({ passed: true });

    await claimIssues(await loadPlanningHost(await loadConfig(root)), ["10"]);

    expect(read(root, "10.draft.md")).not.toContain("Re-split log");

    const { passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10"],
    );

    expect(passed).toBe(true);

    expect(findIssue(10).body).toBe(planBody);

    expect(findIssue(10).comments).toEqual([
      {
        id: 7,
        body: `Re-split log\n\n- 2026-11-20 · #12: later\n${legacy}`,
      },
    ]);
  });

  test("fails a set changing a Segment's subIssues without its Plan before any request", async () => {
    const root = createProject({
      ".ai/issues/new-group.draft.md": `---
title: Group
type: Segment
subIssues: ["#13"]
---

Compass: the group

${segmentDoneWhen}
`,
    });

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["new-group"],
    );

    expect(passed).toBe(false);

    expect(lines).toEqual([
      expect.stringMatching(
        /^new-group: changes the Segment's `subIssues` while the issue listing it is outside the set/,
      ),
    ]);

    expect(requests).toEqual([]);
  });

  test("publishes a new Segment listed by a new Task", async () => {
    const root = createProject({
      ".ai/issues/new-parent.draft.md": `---\ntitle: Parent\ntype: Task\nNature: Feature\nsubIssues: ["#{new-group}"]\n---\n\n${taskBody.replace("#10 · Compass: the extra\n\n", "").replace(/\n+## Tests[^]*$/, "")}\n`,
      ".ai/issues/new-group.draft.md": `---\ntitle: Group\ntype: Segment\nsubIssues: ["#{new-step}"]\n---\n\nCompass: the group\n\n${segmentDoneWhen}\n`,
      ".ai/issues/new-step.draft.md": `---\ntitle: Step\ntype: Task\nNature: Feature\n---\n\n${taskBody.replace("#10 · Compass: the extra", "Compass: the step")}\n`,
    });

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["new-parent", "new-group", "new-step"],
    );

    expect({ lines, passed }).toMatchObject({ passed: true });
  });

  test("publishes a Segment missing **Done when**, which only check and readiness refuse", async () => {
    const root = createProject({
      ".ai/issues/new-parent.draft.md": `---\ntitle: Parent\ntype: Task\nNature: Feature\nsubIssues: ["#{new-group}"]\n---\n\n${taskBody.replace("#10 · Compass: the extra\n\n", "").replace(/\n+## Tests[^]*$/, "")}\n`,
      ".ai/issues/new-group.draft.md": `---\ntitle: Group\ntype: Segment\nsubIssues: ["#{new-step}"]\n---\n\nCompass: the group\n`,
      ".ai/issues/new-step.draft.md": `---\ntitle: Step\ntype: Task\nNature: Feature\n---\n\n${taskBody.replace("#10 · Compass: the extra", "Compass: the step")}\n`,
    });

    const check = await checkIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["new-parent", "new-group", "new-step"],
      "worker",
    );

    expect(check.lines).toContain(
      "new-group: **Done when** is missing: write it.",
    );

    const { passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["new-parent", "new-group", "new-step"],
    );

    expect(passed).toBe(true);
  });

  async function changeClaimedSegment(parent: MockIssue) {
    issues.set(parent.number, parent);

    issues.set(
      31,
      createIssue(31, {
        type: "Segment",
        body: `#${parent.number} · Compass: the segment\n\n${segmentDoneWhen}`,
        subIssues: [32],
      }),
    );

    issues.set(32, createIssue(32, {}));

    const {
      root,
      config,
    } = await claimEdited(["31"], "31", '"#32"', '"#32"\n  - "#{new-step}"');

    await config.context.filesystem.write(
      ".ai/issues/new-step.draft.md",
      `---\ntitle: Step\ntype: Task\nNature: Feature\n---\n\n${taskBody.replace("#10 · Compass: the extra", "Compass: the step")}\n`,
    );

    await config.context.filesystem.flush();

    return publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["31", "new-step"],
    );
  }

  test("changes a claimed Segment's members under a Task without the Task, never under a Plan", async () => {
    const underTask = await changeClaimedSegment(
      createIssue(30, { subIssues: [31] }),
    );

    expect(underTask.passed).toBe(true);

    findIssue(10).subIssues.push(31);

    const underPlan = await changeClaimedSegment({
      ...findIssue(10),
      subIssues: [11, 12, 31],
    });

    expect(underPlan.lines).toEqual([
      expect.stringMatching(
        /^31: changes the Segment's `subIssues` while the plan holding it is outside the set/,
      ),
    ]);
  });

  test("fails checking a Segment draft listing another Segment draft", async () => {
    const root = createProject({
      ".ai/issues/new-outer.draft.md": `---\ntitle: Outer\ntype: Segment\nsubIssues: ["#{new-inner}"]\n---\n\nCompass: the outer\n\n${segmentDoneWhen}\n`,
      ".ai/issues/new-inner.draft.md": `---\ntitle: Inner\ntype: Segment\nsubIssues: ["#13"]\n---\n\nCompass: the inner\n\n${segmentDoneWhen}\n`,
    });

    const { lines, passed } = await checkIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["new-outer", "new-inner"],
      "worker",
    );

    expect(passed).toBe(false);

    expect(lines).toContainEqual(
      expect.stringContaining(
        "A Segment directly under a Segment: list its members in the parent Segment instead.",
      ),
    );
  });

  async function failCreatingExtra(request: string) {
    const root = createProject();

    await claimPlanWithExtra(root);

    failing = request;

    await expect(
      publishIssues(
        await loadPlanningHost(await loadConfig(root)),
        citeAnything,
        ["10", "new-extra"],
      ),
    ).rejects.toThrow("500");

    expect(
      listIssueFiles(root, ["14.md", "14.draft.md", "new-extra.draft.md"]),
    ).toEqual(["14.md", "14.draft.md"]);

    return root;
  }

  test("records a created issue before its Blockers write, so a second publish updates it", async () => {
    const root = await failCreatingExtra(
      "POST /repos/AUAUST/app/issues/14/issue-field-values",
    );

    expect(read(root, "14.draft.md")).toContain("title: Extra");

    failing = undefined;

    const { passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10", "14"],
    );

    expect(passed).toBe(true);

    expect(
      requests.filter((request) => {
        return request === "POST /repos/AUAUST/app/issues";
      }),
    ).toHaveLength(1);

    expect(findIssue(14)).toMatchObject({ title: "Extra", type: "Task" });
  });

  test("leaves a created issue as a claim when a request fails, and a second publish completes the set", async () => {
    const root = await failCreatingExtra("PATCH /repos/AUAUST/app/issues/14");

    expect(read(root, "10.draft.md")).toContain('ref: "#14"');

    failing = undefined;

    const { passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10", "14"],
    );

    expect(passed).toBe(true);

    expect(findIssue(10).subIssues).toEqual([11, 14, 12]);

    expect(findIssue(14).fields.has("Blockers")).toBe(false);

    expect(
      listIssueFiles(root, ["10.md", "10.draft.md", "14.md", "14.draft.md"]),
    ).toEqual([]);
  });

  test("claims a Task without its chain and publishes the same header back", async () => {
    const published = taskBody.replace(
      "#10 · Compass: the extra",
      "#10 › #11 · Pipeline: gist",
    );

    findIssue(13).body = published;

    const root = createProject();

    await claimIssues(await loadPlanningHost(await loadConfig(root)), ["13"]);

    expect(read(root, "13.draft.md")).toContain(
      "---\n\nPipeline: gist\n\n## Context",
    );

    const { passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["13"],
    );

    expect(passed).toBe(true);

    expect(findIssue(13).body).toBe(published);
  });

  test("renders the chain of a new Task listed in a new Segment under a claimed Plan", async () => {
    const { root, config } = await claimEdited(
      ["10"],
      "10",
      '  - ref: "#12"',
      '  - ref: "#{new-group}"\n    gist: the group\n    sections: []\n  - ref: "#12"',
    );

    await config.context.filesystem.write(
      ".ai/issues/new-group.draft.md",
      `---\ntitle: Group\ntype: Segment\nsubIssues: ["#{new-step}"]\n---\n\nCompass: the group\n\n${segmentDoneWhen}\n`,
    );

    await config.context.filesystem.write(
      ".ai/issues/new-step.draft.md",
      `---\ntitle: Step\ntype: Task\nNature: Feature\n---\n\n${taskBody.replace("#10 · Compass: the extra", "Compass: the step")}\n`,
    );

    await config.context.filesystem.flush();

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10", "new-group", "new-step"],
    );

    expect({ lines, passed }).toMatchObject({ passed: true });

    const group = [...issues.values()].find(({ title }) => title === "Group");

    const step = [...issues.values()].find(({ title }) => title === "Step");

    expect(group?.body).toBe(`#10 · Compass: the group\n\n${segmentDoneWhen}`);

    expect(step?.body.split("\n")[0]).toBe(
      `#10 › #${group?.number} · Compass: the step`,
    );
  });

  test("fails moving a Segment to another Plan without its members' drafts before any request", async () => {
    const root = createProject();

    const config = await loadConfig(root);

    await claimIssues(await loadPlanningHost(config), ["10", "11"]);

    await config.context.filesystem.write(
      ".ai/issues/10.draft.md",
      read(root, "10.draft.md").replace(
        '  - ref: "#11"\n    gist: the segment\n    sections:\n      - Compass\n      - done\n',
        "",
      ),
    );

    await config.context.filesystem.write(
      ".ai/issues/new-other.draft.md",
      `---\ntitle: Other\ntype: Plan\nsubIssues:\n  - ref: "#11"\n    gist: the segment\n    sections: []\n---\n\n## Compass\n\ng\n\n## Decisions\n\n- d\n`,
    );

    await config.context.filesystem.flush();

    requests = [];

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10", "11", "new-other"],
    );

    expect(passed).toBe(false);

    expect(lines).toEqual([
      expect.stringMatching(
        /^11: changes the ancestors of #13 outside the set: claim them/,
      ),
    ]);

    expect(requests.filter((request) => !request.startsWith("GET"))).toEqual(
      [],
    );
  });

  async function moveIntoPlan(parent: MockIssue) {
    parent.subIssues.push(20);

    issues.set(parent.number, parent);

    issues.set(
      20,
      createIssue(20, {
        body: taskBody.replace("#10 · ", () => {
          return parent.type === "Plan"
            ? `#${parent.number} · `
            : "#10 › #12 · ";
        }),
      }),
    );

    const root = createProject();

    const config = await loadConfig(root);

    await claimIssues(await loadPlanningHost(config), ["10", "20"]);

    await config.context.filesystem.write(
      ".ai/issues/10.draft.md",
      read(root, "10.draft.md").replace(
        '  - ref: "#12"',
        '  - ref: "#20"\n    gist: the moved\n    sections: []\n  - ref: "#12"',
      ),
    );

    await config.context.filesystem.write(
      ".ai/issues/20.draft.md",
      withResplit(read(root, "20.draft.md"), "the moved stands alone"),
    );

    await config.context.filesystem.flush();

    requests = [];

    return publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10", "20"],
    );
  }

  test("moves an issue out of a Task outside the set by replacing its parent", async () => {
    const { lines, passed } = await moveIntoPlan(findIssue(12));

    expect({ lines, passed }).toMatchObject({ passed: true });

    expect(links).toEqual([
      expect.objectContaining({ sub_issue_id: 1020, replace_parent: true }),
    ]);

    expect(findIssue(20).body.split("\n")[0]).toBe("#10 · Compass: the extra");
  });

  test("fails moving an issue out of a Plan outside the set before any write", async () => {
    const {
      lines,
      passed,
    } = await moveIntoPlan(createIssue(30, { type: "Plan", body: planBody }));

    expect(passed).toBe(false);

    expect(lines).toEqual([
      expect.stringMatching(
        /^10: moves #20 out of the Plan #30, .*`metalbrain planning issue claim 30`/,
      ),
    ]);

    expect(requests.filter((request) => !request.startsWith("GET"))).toEqual(
      [],
    );
  });

  test("publishes a draft edit when the claimed base differs from GitHub only by formatting", async () => {
    const root = createFormattedProject();

    const { lines, passed } = await claimTable(root, undefined);

    expect({ last: lines.at(-1), passed }).toEqual({
      last: "13: published as #13",
      passed: true,
    });

    expect(findIssue(13).body).toContain("- Done more.");
  });

  test("still reports a body conflict when GitHub changed another section", async () => {
    const root = createFormattedProject();

    const { lines, passed } = await claimTable(root, "- remote");

    expect(passed).toBe(false);

    expect(lines).toEqual([
      expect.stringMatching(
        /^13: `body` changed both in the draft and on GitHub since the claim/,
      ),
    ]);
  });

  test("claims an issue's files already formatted", async () => {
    findIssue(13).body = tableBody;

    const root = createFormattedProject();

    await claimIssues(await loadPlanningHost(await loadConfig(root)), ["13"]);

    for (const file of ["13.md", "13.draft.md"]) {
      const content = read(root, file);

      expect(await format(content, { parser: "markdown" })).toBe(content);
    }
  });
});

describe("registered repositories", () => {
  test("renders references relative to each draft's target repository", async () => {
    const root = createProject({
      ".ai/issues/toolkit.new-port.draft.md": `---
title: Port
type: Task
Nature: Feature
---

## Context

Follows #{app.12} and #{toolkit.45}.

## Done when

- Done.
`,
      ".ai/issues/new-local.draft.md": `---
title: "Local after #{toolkit.new-port}, #{app.7} and \`#{app.8}\`"
type: Task
Nature: Feature
blockedBy: ["#{toolkit.new-port}"]
---

## Context

Follows #{app.7}.

## Done when

- Done.

## Tests

- t → passes
`,
    });

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["toolkit.new-port", "new-local"],
    );

    expect({ lines, passed }).toMatchObject({ passed: true });

    expect(findIssue(46, "toolkit").body).toContain(
      "Follows AUAUST/app#12 and #45.",
    );

    expect(findIssue(46, "toolkit").body.split("\n")[0]).toBe(
      renderExternalWriteMarker("AUAUST/app"),
    );

    expect(findIssue(14).body).toContain("Follows #7.");

    expect(findIssue(14).body).not.toContain(externalWritePrefix);

    expect(findIssue(14).title).toBe(
      "Local after AUAUST/toolkit#46, #7 and `#{app.8}`",
    );

    expect(requests).toContain(
      "POST /repos/AUAUST/app/issues/14/dependencies/blocked_by",
    );
  });

  test("reads every reference form in manifests and texts, links and renders each canonically", async () => {
    const root = createProject({
      ".ai/issues/new-tree.draft.md": `---
title: Tree after https://github.com/AUAUST/app/issues/12
type: Plan
subIssues:
  - ref: leaf
    gist: "After #{toolkit.45}"
    sections: []
  - ref: toolkit.45
    gist: "The port"
    sections: []
---

## Compass

See AUAUST/toolkit#45, other/lib#3 and [this](https://github.com/AUAUST/app/issues/12).

## Decisions

- d

## Done when

- d
`,
      ".ai/issues/new-leaf.draft.md": `---
title: Leaf
type: Task
Nature: Feature
blockedBy: [12, "https://github.com/AUAUST/app/issues/13"]
---

Compass: the leaf

## Context

c

## Done when

- Done.

## Tests

- t → passes
`,
    });

    const port = findIssue(45, "toolkit");

    port.body = port.body.replace(foreignTests, "");

    await claimIssues(await loadPlanningHost(await loadConfig(root)), [
      "AUAUST/toolkit#45",
    ]);

    const config = await loadConfig(root);

    await expect(
      checkIssues(
        await loadPlanningHost(config),
        citeAnything,
        ["tree", "leaf"],
        "worker",
      ),
    ).resolves.toMatchObject({ passed: true });

    await expect(
      publishIssues(await loadPlanningHost(config), citeAnything, [
        "tree",
        "leaf",
        "toolkit.45",
      ]),
    ).resolves.toMatchObject({ passed: true });

    const tree = findIssue(14);

    expect(tree).toMatchObject({
      title: "Tree after #12",
      subIssues: [15],
      toolkitSubIssues: [45],
    });

    expect(tree.body).toContain(
      "See AUAUST/toolkit#45, other/lib#3 and [this](https://github.com/AUAUST/app/issues/12).",
    );

    expect(tree.body).toContain("1. #15: After AUAUST/toolkit#45");
    expect(tree.body).toContain("2. AUAUST/toolkit#45: The port");

    expect(
      requests.filter((request) => {
        return (
          request === "POST /repos/AUAUST/app/issues/15/dependencies/blocked_by"
        );
      }),
    ).toHaveLength(2);
  });

  test("reads a claimed child respelled as its URL as unchanged", async () => {
    const root = createProject({});

    await claimIssues(await loadPlanningHost(await loadConfig(root)), ["10"]);

    const config = await loadConfig(root);

    await config.context.filesystem.write(
      ".ai/issues/10.draft.md",
      read(root, "10.draft.md").replace(
        '"#12"',
        "https://github.com/AUAUST/app/issues/12",
      ),
    );

    await config.context.filesystem.flush();

    findIssue(10).body = planBody.replace("the task", "the edited task");

    await expect(
      publishIssues(
        await loadPlanningHost(await loadConfig(root)),
        citeAnything,
        ["10"],
      ),
    ).resolves.toMatchObject({ passed: true });

    expect(findIssue(10).body).toContain("2. #12: the edited task");
  });

  test("refuses an unregistered name in a gist and notes a reference in a code span", async () => {
    const root = createProject({
      ".ai/issues/new-tree.draft.md": `---
title: Tree
type: Plan
subIssues:
  - ref: 12
    gist: "After #{unknown.1}"
    sections: []
  - ref: other/lib#3
    gist: "Outside"
    sections: []
---

## Compass

See \`#{unknown.2}\`.

## Decisions

- d

## Done when

- d
`,
    });

    const config = await loadConfig(root);

    const { lines, passed } = await checkIssues(
      await loadPlanningHost(config),
      citeAnything,
      ["tree"],
      "worker",
    );

    expect(passed).toBe(false);

    for (const part of [
      "`#{unknown.1}`: Unknown repository `unknown`; registered: app (",
      "`other/lib#3`: Unknown repository `other/lib`",
      "info: `#{unknown.2}` is in a code span",
    ]) {
      expect(lines).toContainEqual(expect.stringContaining(part));
    }

    await expect(
      publishIssues(await loadPlanningHost(config), citeAnything, ["tree"]),
    ).resolves.toMatchObject({ passed: false });
  });

  test("lists the registered names for an unknown repository", async () => {
    const root = createProject({
      ".ai/issues/new-lost.draft.md": `---
title: Lost
type: Task
Nature: Feature
---

## Context

See #{unknown.1}.

## Done when

- Done.

## Tests

- t → passes
`,
    });

    const { lines, passed } = await checkIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["new-lost"],
      "worker",
    );

    expect(passed).toBe(false);

    expect(lines).toContainEqual(
      expect.stringContaining(
        "Unknown repository `unknown`; registered: app (",
      ),
    );
  });

  function listBlockersWrites() {
    return requests.filter((request) => {
      return (
        request.includes("issue-field-values") && !request.startsWith("GET")
      );
    });
  }

  test("claims another repository's issue without the lock, its references qualified", async () => {
    findIssue(
      45,
      "toolkit",
    ).body = "## Context\n\nAfter #186 and AUAUST/app#5.\n\n## Done when\n\n- Done.\n\n## Tests\n\n- t";

    findIssue(45, "toolkit").title = "Port after AUAUST/app#5";

    const root = createProject();

    expect(
      await claimIssues(await loadPlanningHost(await loadConfig(root)), [
        "AUAUST/toolkit#45",
      ]),
    ).toEqual(["toolkit.45"]);

    expect(
      listIssueFiles(root, ["toolkit.45.md", "toolkit.45.draft.md"]),
    ).toEqual(["toolkit.45.md", "toolkit.45.draft.md"]);

    expect(read(root, "toolkit.45.draft.md")).toContain(
      "After #{toolkit.186} and #{app.5}.",
    );

    expect(read(root, "toolkit.45.draft.md")).toContain(
      'title: "Port after #{app.5}"',
    );

    expect(listBlockersWrites()).toEqual([]);
  });

  test("publishes another repository's claimed issue merged with a GitHub edit, without the lock", async () => {
    findIssue(45, "toolkit").body = taskBody
      .replace("#10 · Compass: the extra\n\n", "")
      .replace(foreignTests, "");

    const root = createProject();

    const config = await loadConfig(root);

    await claimIssues(await loadPlanningHost(config), ["toolkit.45"]);

    await config.context.filesystem.write(
      ".ai/issues/toolkit.45.draft.md",
      read(root, "toolkit.45.draft.md").replace("- Done.", "- Done more."),
    );

    await config.context.filesystem.flush();

    findIssue(45, "toolkit").title = "Remote";

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["toolkit.45"],
    );

    expect({ last: lines.at(-1), passed }).toEqual({
      last: "toolkit.45: published as #45",
      passed: true,
    });

    expect(findIssue(45, "toolkit").title).toBe("Remote");

    expect(findIssue(45, "toolkit").body).toContain("- Done more.");

    expect(listBlockersWrites()).toEqual([]);
  });

  test("fails a set re-parenting another repository's issue it does not claim", async () => {
    const { root } = await claimEdited(
      ["10", "11"],
      "11",
      '  - "#13"',
      '  - "#13"\n  - "#{toolkit.45}"',
    );

    requests = [];

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10", "11"],
    );

    expect(passed).toBe(false);

    expect(lines).toEqual([
      expect.stringContaining(
        "11: changes the ancestors of #{toolkit.45} outside the set: claim them with `metalbrain planning issue claim toolkit.45`",
      ),
    ]);

    expect(requests.filter((request) => !request.startsWith("GET"))).toEqual(
      [],
    );
  });

  function createForeignDraft(reference: string) {
    return createProject({
      ".ai/issues/toolkit.new-foo.draft.md": `---
title: Foo
type: Task
Nature: Feature
---

## Context

After ${reference}.

## Done when

- Done.
`,
    });
  }

  test("fails a bare reference in a draft of another repository and passes its qualified form", async () => {
    const bare = await checkIssues(
      await loadPlanningHost(await loadConfig(createForeignDraft("#186"))),
      citeAnything,
      ["toolkit.new-foo"],
      "worker",
    );

    expect(bare.passed).toBe(false);

    expect(bare.lines).toContainEqual(
      expect.stringContaining("`#186` is bare in a draft of AUAUST/toolkit"),
    );

    const qualified = await checkIssues(
      await loadPlanningHost(
        await loadConfig(createForeignDraft("#{toolkit.186}")),
      ),
      citeAnything,
      ["toolkit.new-foo"],
      "worker",
    );

    expect(qualified.passed).toBe(true);
  });

  function createCrashDraft(fix: string) {
    return createProject({
      ".ai/issues/toolkit.new-crash.draft.md": `---
title: Crash
type: Problem
Defect: Bug
---

## Context

Running \`port\` from #{app.12} crashes.

## Leads

- The stack trace ends in \`parse\`.
${fix}`,
    });
  }

  test("refuses **Fix** in a draft of another repository, naming that repository's agents", async () => {
    const root = createCrashDraft("\n## Fix\n\nGuard `parse`.\n");

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["toolkit.new-crash"],
    );

    expect({ lines, passed }).toEqual({
      lines: expect.arrayContaining([
        "toolkit.new-crash: **Fix** states a cause, mechanism or approach in AUAUST/toolkit's code, which AUAUST/toolkit's agents settle: a draft written from AUAUST/app keeps only **Context**, **Leads**, and **Done when**, stating the symptoms you see and the outcome you need. Delete **Fix**.",
      ]),
      passed: false,
    });
  });

  test("publishes a draft of another repository holding only **Context** and **Leads** with the external write marker", async () => {
    const root = createCrashDraft("");

    const { passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["toolkit.new-crash"],
    );

    expect(passed).toBe(true);

    expect(findIssue(46, "toolkit").body.split("\n")[0]).toBe(
      renderExternalWriteMarker("AUAUST/app"),
    );
  });

  test("refuses a new Plan drafted for another repository", async () => {
    const root = createProject({
      ".ai/issues/toolkit.new-roadmap.draft.md": `---
title: Roadmap
type: Plan
---

${planBody}
`,
    });

    const { lines, passed } = await checkIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["toolkit.new-roadmap"],
      "worker",
    );

    expect(passed).toBe(false);

    expect(lines).toContain(
      "toolkit.new-roadmap: A new Plan for AUAUST/toolkit cannot be drafted from AUAUST/app: planning belongs to the repository owning the work, so AUAUST/toolkit's agents plan it. Draft your need as a Task or Problem instead.",
    );
  });

  test("republishes another repository's published Plan with a new issue of its tree", async () => {
    const root = createProject({
      "package.json": JSON.stringify({
        name: "@auaust/toolkit",
        type: "module",
        repository: "github:AUAUST/toolkit",
        dependencies: { "@auaust/app": "1.0.0" },
      }),
      "node_modules/@auaust/app/package.json": JSON.stringify({
        name: "@auaust/app",
        repository: "github:AUAUST/app",
      }),
    });

    const config = await loadConfig(root);

    await claimIssues(await loadPlanningHost(config), ["app.10"]);

    await config.context.filesystem.write(
      ".ai/issues/app.10.draft.md",
      read(root, "app.10.draft.md").replace(
        '  - ref: "#{app.12}"',
        '  - ref: "#{app.new-need}"\n    gist: the need\n    sections: []\n  - ref: "#{app.12}"',
      ),
    );

    await config.context.filesystem.write(
      ".ai/issues/app.new-need.draft.md",
      `---\ntitle: Need\ntype: Task\nNature: Feature\n---\n\n${taskBody.replace("#10 · Compass: the extra", "Compass: the need").replace(foreignTests, "")}\n`,
    );

    await config.context.filesystem.flush();

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["app.10", "app.new-need"],
    );

    expect({ lines, passed }).toMatchObject({ passed: true });

    expect(findIssue(10).body).not.toContain(externalWritePrefix);

    expect(findIssue(10).comments).toEqual([
      {
        id: 1,
        body: expect.stringMatching(
          /^External write log\n\n- \d{4}-\d{2}-\d{2} · AUAUST\/toolkit$/,
        ),
      },
    ]);

    expect(findIssue(14).body.split("\n").slice(0, 3)).toEqual([
      renderExternalWriteMarker("AUAUST/toolkit"),
      "",
      "#10 · Compass: the need",
    ]);
  });

  test("drops the external write marker when the target repository republishes the issue", async () => {
    findIssue(
      45,
      "toolkit",
    ).body = `${renderExternalWriteMarker("AUAUST/app")}\n\n${taskBody.replace("#10 · Compass: the extra\n\n", "")}`;

    const root = createProject({
      "package.json": JSON.stringify({
        name: "@auaust/toolkit",
        type: "module",
        repository: "github:AUAUST/toolkit",
      }),
    });

    await claimIssues(await loadPlanningHost(await loadConfig(root)), ["45"]);

    expect(read(root, "45.draft.md")).not.toContain(externalWritePrefix);

    const { passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["45"],
    );

    expect(passed).toBe(true);

    expect(findIssue(45, "toolkit").body).toBe(
      taskBody.replace("#10 · Compass: the extra\n\n", ""),
    );
  });

  test("claims a Plan's roadmap line naming a toolkit sub-issue and publishes it back unchanged", async () => {
    const body = planBody.replace(
      "2. #12: the task",
      "2. #12: the task\n3. AUAUST/toolkit#45: the port · [Decisions](#decisions)",
    );

    findIssue(10).body = body;

    findIssue(10).toolkitSubIssues = [45];

    const root = createProject();

    await claimIssues(await loadPlanningHost(await loadConfig(root)), ["10"]);

    expect(read(root, "10.draft.md")).toContain(`  - ref: "#{toolkit.45}"
    gist: the port
    sections:
      - Decisions`);

    const { passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10"],
    );

    expect(passed).toBe(true);

    expect(findIssue(10).body).toBe(body);
  });

  test("renders the chain of a toolkit Task under a Segment and passes its header check", async () => {
    const { root, config } = await claimEdited(
      ["10", "11"],
      "11",
      '  - "#13"',
      '  - "#13"\n  - "#{toolkit.new-port}"',
    );

    await config.context.filesystem.write(
      ".ai/issues/toolkit.new-port.draft.md",
      `---\ntitle: Port\ntype: Task\nNature: Feature\n---\n\n${taskBody.replace("#10 · Compass: the extra", "Compass: the port").replace(foreignTests, "")}\n`,
    );

    await config.context.filesystem.flush();

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["10", "11", "toolkit.new-port"],
    );

    expect({ lines, passed }).toMatchObject({ passed: true });

    expect(findIssue(11).toolkitSubIssues).toEqual([46]);

    expect(findIssue(46, "toolkit").body.split("\n").slice(0, 3)).toEqual([
      renderExternalWriteMarker("AUAUST/app"),
      "",
      "AUAUST/app#10 › AUAUST/app#11 · Compass: the port",
    ]);

    const check = await checkIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["toolkit.46"],
      "worker",
    );

    expect(check.lines).toEqual(["#46 ready"]);
  });

  test("checks a published issue of a registered repository", async () => {
    const root = createProject();

    await checkIssues(
      await loadPlanningHost(await loadConfig(root)),
      citeAnything,
      ["toolkit.45"],
      "worker",
    );

    expect(requests).toContain("GET /repos/AUAUST/toolkit/issues/45");
  });
});

describe("releaseIssues", () => {
  test("removes Drafting from Blockers, keeping the other options", async () => {
    findIssue(12).fields.set("Blockers", ["Drafting", "Delayed"]);

    const config = await loadConfig(createProject());

    expect(
      await releaseIssues(await loadPlanningHost(config), ["12", "13"]),
    ).toEqual([
      { number: 12, released: true },
      { number: 13, released: false },
    ]);

    expect(findIssue(12).fields.get("Blockers")).toEqual(["Delayed"]);
  });

  test("refuses an issue with a local draft before any request", async () => {
    const config = await loadConfig(
      createProject({ ".ai/issues/12.draft.md": extraDraft }),
    );

    await expect(
      releaseIssues(await loadPlanningHost(config), ["12"]),
    ).rejects.toThrow(".ai/issues/12.draft.md exists");

    expect(requests).toEqual([]);
  });
});

describe("cached copies after writes", () => {
  test("claim, release and publish leave the written issue's copy and its cached parent's as GitHub holds them", async () => {
    const root = createProject();

    const config = await loadConfig(root);

    await readIssue(await loadPlanningHost(config), "10");

    await readIssue(await loadPlanningHost(config), "12");

    await claimIssues(await loadPlanningHost(config), ["12"]);

    requests = [];

    expect(
      (await readIssue(await loadPlanningHost(config), "12")).issue.fields,
    ).toEqual({
      Nature: "Feature",
      Blockers: ["Drafting"],
    });

    await config.context.filesystem.remove(".ai/issues/12.draft.md");

    await config.context.filesystem.flush();

    await releaseIssues(await loadPlanningHost(config), ["12"]);

    requests = [];

    expect(
      (await readIssue(await loadPlanningHost(config), "12")).issue.fields,
    ).toEqual({
      Nature: "Feature",
    });

    expect(requests).toEqual([]);

    await claimIssues(await loadPlanningHost(config), ["12"]);

    await config.context.filesystem.write(
      ".ai/issues/12.draft.md",
      read(root, "12.draft.md").replace("state: open", "state: completed"),
    );

    await config.context.filesystem.flush();

    expect(
      (
        await publishIssues(await loadPlanningHost(config), citeAnything, [
          "12",
        ])
      ).passed,
    ).toBe(true);

    requests = [];

    expect(
      (await readIssue(await loadPlanningHost(config), "12")).issue.state,
    ).toBe("closed");

    expect(
      (
        await readIssue(await loadPlanningHost(config), "10")
      ).issue.subIssues.map(({ number, state }) => {
        return [number, state];
      }),
    ).toEqual([
      [11, "open"],
      [12, "closed"],
    ]);

    expect(requests).toEqual([]);
  });
});

describe("metalbrain planning issue publish", () => {
  test("exits 0 once every draft published, its drafts named in any reference form", async () => {
    const root = createProject();

    await claimPlanWithExtra(root);

    mockCwd(root);

    const reporter = createTestReporter();

    await runProgram(program({ root: metalbrain }), {
      output: reporter.output,
      argv: ["node", "metalbrain", "planning", "issue", "publish", "#10,extra"],
    });

    const code = process.exitCode;

    process.exitCode = undefined;

    expect(reporter.messages.map(({ text }) => text).slice(-2)).toEqual([
      "10: published as #10",
      "new-extra: published as #14",
    ]);

    expect(code ?? 0).toBe(0);
  });

  test("publishes a claimed leaf's Provides under a plan it does not hold, noting them unchecked", async () => {
    const { config } = await claimEdited(
      ["13"],
      "13",
      "## Done when",
      "## Provides\n\n- Storage: the step\n\n## Done when",
    );

    const { lines, passed } = await publishIssues(
      await loadPlanningHost(config),
      citeAnything,
      ["13"],
    );

    expect({
      passed,
      first: lines[0],
      last: lines.at(-1),
    }).toEqual({
      passed: true,
      first: "13: info: **Provides** not checked: the nearest plan, above `#13`, is not local; claim it to check them.",
      last: "13: published as #13",
    });
  });
});
