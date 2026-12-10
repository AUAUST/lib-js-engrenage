import { describe, expect, test } from "vitest";

import { listDebtMarkers } from "#metalbrain/debt";
import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { createProjectCommentLister } from "#tools/metalbrain/adapters/createProjectCommentLister.ts";

describe("createProjectCommentLister", { timeout: binaryTimeout }, () => {
  test("reads each language's comments from the files Git does not ignore, Liquid's without the shopify-theme preset", async () => {
    const { project } = await createGitRepository(
      {
        "package.json": '{"type":"module"}',
        ".gitignore": "node_modules\n.venv/\n",
        "scripts/probe.py": "import sys  # @debt python marker\n",
        "styles/site.css": "/* @debt css marker */\n",
        "config.yml": "# @debt yaml marker\n",
        "snippets/card.liquid": "<div>\n  {% comment %} @debt liquid marker {% endcomment %}\n</div>\n",
        "data.json": '{ "note": "# @debt not a comment" }\n',
        ".venv/lib/site.py": "# @debt ignored marker\n",
      },
      [],
    );

    const lister = createProjectCommentLister(await loadConfig(project.root));

    expect(await listDebtMarkers(lister)).toEqual([
      {
        file: "config.yml",
        line: 1,
        column: 1,
        statement: "yaml marker",
      },
      {
        file: "scripts/probe.py",
        line: 1,
        column: 13,
        statement: "python marker",
      },
      {
        file: "snippets/card.liquid",
        line: 2,
        column: 3,
        statement: "liquid marker",
      },
      {
        file: "styles/site.css",
        line: 1,
        column: 1,
        statement: "css marker",
      },
    ]);
  });
});
