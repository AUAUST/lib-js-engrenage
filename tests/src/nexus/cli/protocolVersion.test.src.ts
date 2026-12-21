import { expect, test, vi } from "vitest";

import { withRunContext } from "#nexus/cli/operations/withRunContext.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createRunScope } from "#tests/helpers/createRunScope.ts";

test("a copy of another protocol version names both when reading the context", async () => {
  vi.resetModules();

  vi.doMock("#nexus/cli/constants", async (importOriginal) => {
    return { ...(await importOriginal<object>()), protocolVersion: 2 };
  });

  const later = await import("#nexus/cli/operations/getRunContext.ts");

  withRunContext(createRunScope(createTestReporter()), () => {
    expect(() => later.getRunContext()).toThrow(
      /protocol version 2\b.*version 1\b/u,
    );
  });
});
