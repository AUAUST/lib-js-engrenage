import type { closeReasonParameters } from "#metalbrain/planning/issues/contract/constants";

export type CloseReason = keyof typeof closeReasonParameters;
