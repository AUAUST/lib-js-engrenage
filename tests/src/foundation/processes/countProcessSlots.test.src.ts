import { availableParallelism, totalmem } from "node:os";

import { afterEach, expect, test, vi } from "vitest";

import { countProcessSlots } from "#foundation/processes";

vi.mock(import("node:os"), { spy: true });

const gigabyte = 1024 ** 3;

afterEach(() => {
  vi.restoreAllMocks();
});

test.each([
  {
    machine: "bound by its cores",
    cores: 4,
    memory: 64,
    limit: 0,
    slots: 2,
  },
  {
    machine: "bound by its memory",
    cores: 16,
    memory: 32,
    limit: 0,
    slots: 4,
  },
  {
    machine: "whose container limits memory",
    cores: 16,
    memory: 64,
    limit: 16,
    slots: 2,
  },
  {
    machine: "reporting less than its nominal 16 GB",
    cores: 4,
    memory: 15.6,
    limit: 0,
    slots: 2,
  },
  {
    machine: "too small for one",
    cores: 1,
    memory: 2,
    limit: 0,
    slots: 1,
  },
])("counts $slots on a machine $machine", ({ cores, memory, limit, slots }) => {
  vi.mocked(availableParallelism).mockReturnValue(cores);

  vi.mocked(totalmem).mockReturnValue(memory * gigabyte);

  vi.spyOn(process, "constrainedMemory").mockReturnValue(limit * gigabyte);

  expect(countProcessSlots(4 * gigabyte)).toBe(slots);
});
