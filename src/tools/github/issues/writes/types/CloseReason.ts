import type { closeReasonParameters } from "#tools/github/issues/contract/constants.ts";

export type CloseReason = keyof typeof closeReasonParameters;
