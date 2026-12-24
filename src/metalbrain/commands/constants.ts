import { freeze } from "@auaust/toolkit/object";

import {
  handoffsDirectory,
  reportsDirectory,
} from "#metalbrain/instructions/constants";
import { issueDraftsDirectory } from "#metalbrain/planning/constants";

/**
 * The files metalbrain keeps local to a checkout.
 */
export const ownLocalFiles = freeze([
  issueDraftsDirectory,
  handoffsDirectory,
  reportsDirectory,
] as const);
