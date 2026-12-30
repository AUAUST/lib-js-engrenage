import { randomUUID } from "node:crypto";
import { readFileSync, rmSync } from "node:fs";
import { link, mkdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { setTimeout } from "node:timers/promises";

import { hasErrorCode } from "@auaust/toolkit/error";

import { isMissingError, readTextFile } from "#foundation/filesystem";
import { LockTimeoutError } from "#foundation/processes/errors/LockTimeoutError.ts";
import { isProcessAlive } from "#foundation/processes/operations/isProcessAlive.ts";
import { parseLockHolder } from "#foundation/processes/utils/parseLockHolder.ts";
import type { LockHolder } from "#foundation/processes/types";
import type { File } from "#types";

const pollInterval = 500;

const releaseSignals = ["SIGINT", "SIGTERM", "SIGHUP"] as const;

function temporaryOf(file: File, token: string): File {
  return `${file}.${token}`;
}

async function tryCreate(file: File, holder: LockHolder): Promise<boolean> {
  const temporary = temporaryOf(file, holder.token);

  await writeFile(temporary, JSON.stringify(holder));

  try {
    await link(temporary, file);

    return true;
  } catch (error) {
    if (hasErrorCode(error, "EEXIST")) {
      return false;
    }

    throw error;
  } finally {
    await rm(temporary, { force: true });
  }
}

// @debt a waiter that moves away a holder acquired after its read and finds the lock taken again when linking it back leaves two holders running
async function breakStale(
  file: File,
  stale: string,
  token: string,
): Promise<void> {
  const moved = `${file}.${token}.stale`;

  try {
    await rename(file, moved);
  } catch (error) {
    if (isMissingError(error)) {
      return;
    }

    throw error;
  }

  try {
    if ((await readTextFile(moved)) === stale) {
      return;
    }

    await link(moved, file);
  } catch (error) {
    if (!hasErrorCode(error, "EEXIST")) {
      throw error;
    }
  } finally {
    await rm(moved, { force: true });
  }
}

// @debt a stale holder whose pid a live process reuses blocks waiters until the timeout
async function acquire(
  file: File,
  holder: LockHolder,
  { timeout, onWait }: { timeout: number; onWait(holder: LockHolder): void },
): Promise<void> {
  await mkdir(dirname(file), { recursive: true });

  const deadline = Date.now() + timeout;

  let waiting = false;

  for (;;) {
    if (await tryCreate(file, holder)) {
      return;
    }

    const content = await readTextFile(file);

    if (content === undefined) {
      continue;
    }

    const current = parseLockHolder(content);

    if (current === undefined || !isProcessAlive(current.pid)) {
      await breakStale(file, content, holder.token);

      continue;
    }

    if (!waiting) {
      waiting = true;

      onWait(current);
    }

    if (Date.now() >= deadline) {
      throw new LockTimeoutError(file, current);
    }

    await setTimeout(pollInterval);
  }
}

function release(file: File, token: string): void {
  rmSync(temporaryOf(file, token), { force: true });

  let content: string;

  try {
    content = readFileSync(file, "utf-8");
  } catch (error) {
    if (isMissingError(error)) {
      return;
    }

    throw error;
  }

  if (parseLockHolder(content)?.token === token) {
    rmSync(file, { force: true });
  }
}

export async function withProcessLock<T>(
  file: File,
  {
    label,
    timeout,
    onWait,
  }: {
    label: string;
    timeout: number;
    onWait(holder: LockHolder): void;
  },
  run: () => Promise<T>,
): Promise<T> {
  const holder: LockHolder = {
    pid: process.pid,
    token: randomUUID(),
    label,
    started: new Date().toISOString(),
  };

  function settle() {
    process.off("exit", settle);

    for (const signal of releaseSignals) {
      process.off(signal, raise);
    }

    release(file, holder.token);
  }

  function raise(signal: NodeJS.Signals) {
    settle();

    process.kill(process.pid, signal);
  }

  process.once("exit", settle);

  for (const signal of releaseSignals) {
    process.once(signal, raise);
  }

  try {
    await acquire(file, holder, { timeout, onWait });

    return await run();
  } finally {
    settle();
  }
}
