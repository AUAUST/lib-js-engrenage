import {
  argument,
  command,
  option,
  type CommandDeclaration,
} from "@auaust/extendo";
import { helpNotes } from "@auaust/extendo/help";

import type { CommandHost } from "#metalbrain/commands";

/**
 * Declares the issue commands, whose actions ask `host` once they run.
 */
export function createIssue(host: CommandHost): CommandDeclaration {
  return command({
    name: "issue",
    description: "Read published issues and their sub-issue trees, search, comment on and close them, create, claim, check and publish issue drafts, release stale claims, and check published issues.",
    subcommands: [
      command({
        name: "read",
        aliases: ["view"],
        description: "Print the issue's gist: title, state, type, labels, fields, parent, sub-issues, blocked-by, comment count, planning log names, section names with their line counts, and any local draft; then its body, each `##` section that fits in the agents' output limit with those before it, naming each one left out; with section or planning log names, print those sections only, a planning log's name printing its comment with its file after any body section of that name, a name no `##` section or log has printing the deeper heading of that name, and a name the issue lacks listed after the others, failing only when it lacks them all; with --comments, print after the gist and body or the sections each comment with its id and the path of its cached file; with --tree, print the issue and each open sub-issue at any depth, in tree order, each under its path from the root, with its gist or the named sections it holds, printing each closed sub-issue as one line from its parent's copy, unread with everything below it. Serves the cached copy when younger than 5 minutes, otherwise refreshes it with conditional requests; never touches `Drafting` or `.ai/issues/`.",
        arguments: [
          argument({
            name: "ref",
            description: "the issue, in the current or a registered repository, as any issue reference: `123`, `#123`, `toolkit.123`, `<owner>/<repo>#123` or its URL",
          }),
          argument({
            name: "sections",
            description: "names of the sections or planning logs to print, such as `Context`, `Done when` or `Re-split log`",
            optional: true,
            variadic: true,
          }),
        ],
        options: [
          option({
            name: "comments",
            type: "boolean",
            description: "print the issue's comments, each with its id and file",
            default: false,
          }),
          option({
            name: "tree",
            type: "boolean",
            description: "read the issue's whole sub-issue tree, sub-issues of registered repositories included",
            default: false,
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/planning/issue/actions/read.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "search",
        description: "Print one line per issue of the current or a registered repository matching a query in GitHub's issue search syntax, or per issue in the state without one: number, state, type, title, labels, parent and header gist. Searches GitHub on each call, never the cache.",
        annotations: [
          helpNotes({
            consider: "Before filing an issue, to find those already on its subject.",
          }),
        ],
        arguments: [
          argument({
            name: "query",
            description: "a query in GitHub's issue search syntax, such as `cache in:title label:CLI`; lists every issue in the state without one",
            optional: true,
          }),
        ],
        options: [
          option({
            name: "state",
            type: "string",
            placeholder: "state",
            description: "state of the issues to search",
            choices: ["open", "closed", "all"],
            default: "open",
          }),
          option({
            name: "repo",
            type: "string",
            placeholder: "repo",
            description: "short or full name of the registered repository to search; defaults to the current one",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/planning/issue/actions/search.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "create",
        description: "Write `.ai/issues/new-<slug>.draft.md`, or `<repo>.new-<slug>.draft.md` with --repo, with the type's manifest, each option listed as a comment, and its contract's body skeleton; with --parent, list it in the parent draft's `subIssues`.",
        arguments: [
          argument({
            name: "type",
            description: "the issue type's meaning or GitHub name, in any case, such as `task` or `Task`",
          }),
        ],
        options: [
          option({
            name: "slug",
            type: "string",
            placeholder: "slug",
            description: "a slug holding a letter, with or without the `new-` prefix; defaults to `<type>-<k>` with the first free `k`",
          }),
          option({
            name: "repo",
            type: "string",
            placeholder: "repo",
            description: "short or full name of the registered repository to create the issue in; defaults to the current one",
          }),
          option({
            name: "parent",
            type: "string",
            placeholder: "ref",
            description: "the parent, as any reference to an issue (`123`, `<owner>/<repo>#123`) or a new draft (`new-plan`, `plan`)",
          }),
          option({
            name: "after",
            type: "string",
            placeholder: "ref",
            description: "sibling in the parent's `subIssues` to place it after, as any reference to an issue (`123`, `<owner>/<repo>#123`) or a new draft (`new-plan`, `plan`); defaults to last",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/planning/issue/actions/create.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "claim",
        description: "For each published issue, write `.ai/issues/<ref>.md` with the manifest and body as fetched and `.ai/issues/<ref>.draft.md` with its manifest and body, then add `Drafting` to its Blockers when it belongs to the current repository; fails when a draft exists already.",
        annotations: [
          helpNotes({
            consider: "Before editing a published issue, to draft it locally.",
          }),
        ],
        arguments: [
          argument({
            name: "refs",
            description: "the issues, each as any issue reference",
            variadic: true,
            separator: ",",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/planning/issue/actions/claim.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "check",
        description: "Check each ref: a ref with a local draft checks its manifest, its body against its type's contract and its references, without network; any other issue number checks the published issue against the issue contract, reporting its sub-issues and blocking issues as open, closed by an unpushed commit of a checkout closing it as GitHub reads its message, or closed on GitHub, and the checkouts' commits `Towards` it. Exit 1 with one line per finding.",
        arguments: [
          argument({
            name: "refs",
            description: "drafts or issues, each as any issue reference (`123`, `#123`, `toolkit.123`, `<owner>/<repo>#123` or its URL) or a new draft (`new-plan`, `plan`)",
            variadic: true,
            separator: ",",
          }),
        ],
        options: [
          option({
            name: "for",
            type: "string",
            placeholder: "role",
            description: "who a published issue is checked for",
            choices: ["worker", "debugger"],
            default: "worker",
          }),
          option({
            name: "checkout",
            type: "string",
            placeholder: "checkout",
            description: "checkout whose commits up to `<ref>`, `HEAD` by default, count for its repository's issues, as `<repo>=<directory>[@<ref>]`; the current directory counts for its own repository unless a checkout names it; end with `@HEAD` when the directory holds an `@`",
            default: [],
            multiple: true,
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/planning/issue/actions/check.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "publish",
        description: "Validate the drafts as a set, merge each claimed issue with its GitHub changes since the claim, create the new issues, then set each issue's title, body, type, labels, fields, state, sub-issues and blocked-by relations, render Plan roadmaps, clear `Drafting`, print each issue's diff and delete its files. Exit 1 with one line per finding, before any write.",
        arguments: [
          argument({
            name: "refs",
            description: "drafts, each as any reference to an issue (`123`, `<owner>/<repo>#123`) or a new draft (`new-plan`, `plan`)",
            variadic: true,
            separator: ",",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/planning/issue/actions/publish.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "comment",
        description: "Post a comment on a published issue, or with --edit replace one of its comments, by the id `read --comments` prints; then refresh the cached copy of the issue and of each cached issue listing it.",
        annotations: [
          helpNotes({
            consider: "When a finding or decision belongs on a published issue.",
          }),
        ],
        arguments: [
          argument({
            name: "ref",
            description: "the issue, in the current or a registered repository, as any issue reference: `123`, `#123`, `toolkit.123`, `<owner>/<repo>#123` or its URL",
          }),
        ],
        options: [
          option({
            name: "body",
            type: "string",
            placeholder: "text",
            description: "the comment's body",
          }),
          option({
            name: "body-file",
            type: "string",
            placeholder: "file",
            description: "a file holding the comment's body, `-` for stdin",
          }),
          option({
            name: "edit",
            type: "string",
            placeholder: "id",
            description: "id of the issue's comment to replace",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/planning/issue/actions/comment.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "close",
        description: "Close a published issue as completed, not planned or duplicate, after posting --comment on it when given; then refresh the cached copy of the issue and of each cached issue listing it. Fails before any request when the issue has a local draft: close it through the draft's `state` instead.",
        annotations: [
          helpNotes({
            consider: "A commit's `Closes` line closes its issue once on the default branch; this closes one without waiting for such a commit.",
          }),
        ],
        arguments: [
          argument({
            name: "ref",
            description: "the issue, in the current or a registered repository, as any issue reference: `123`, `#123`, `toolkit.123`, `<owner>/<repo>#123` or its URL",
          }),
        ],
        options: [
          option({
            name: "reason",
            type: "string",
            placeholder: "reason",
            description: "why the issue closes; `duplicate` takes --duplicate-of",
            choices: ["completed", "not planned", "duplicate"],
            default: "completed",
          }),
          option({
            name: "duplicate-of",
            type: "string",
            placeholder: "ref",
            description: "the canonical issue of a duplicate, as any issue reference",
          }),
          option({
            name: "comment",
            type: "string",
            placeholder: "text",
            description: "a comment to post before closing",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/planning/issue/actions/close.ts");

          return run.bind(undefined, host);
        },
      }),
      command({
        name: "release",
        description: "For each issue of the current repository, remove `Drafting` from its Blockers, keeping its other options; fails when `.ai/issues/<n>.draft.md` exists.",
        annotations: [
          helpNotes({
            consider: "When an issue keeps `Drafting` after its claim's draft was deleted, which leaves it blocked.",
          }),
        ],
        arguments: [
          argument({
            name: "refs",
            description: "the issues, each as any issue reference",
            variadic: true,
            separator: ",",
          }),
        ],
        async action() {
          const {
            default: run,
          } = await import("#bin/metalbrain/planning/issue/actions/release.ts");

          return run.bind(undefined, host);
        },
      }),
    ],
  });
}
