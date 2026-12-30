import { hasErrorCode } from "@auaust/toolkit/error";

/**
 * Whether a process runs under `pid`, one this user may not signal included.
 */
export function isProcessAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);

    return true;
  } catch (error) {
    if (hasErrorCode(error, "ESRCH")) {
      return false;
    }

    if (hasErrorCode(error, "EPERM")) {
      return true;
    }

    throw error;
  }
}
