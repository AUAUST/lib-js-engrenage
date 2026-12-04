import type { closeReasonParameters } from "#tools/github/issues/contract/constants";

export type CloseReason = keyof typeof closeReasonParameters;
