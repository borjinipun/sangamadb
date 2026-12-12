export const AGENT_IDS = ["AGT-01", "AGT-02", "AGT-03", "AGT-04", "AGT-05"] as const;
export type AgentId = (typeof AGENT_IDS)[number];

export const ROLES = ["viewer", "dba", "senior_dba", "data_owner", "admin", "auditor"] as const;
export type Role = (typeof ROLES)[number];

export const RUN_STATES = [
  "RECEIVED", "COLLECTING", "ANALYZING", "PENDING_APPROVAL", "APPROVED",
  "EXECUTING", "SUCCEEDED", "FAILED", "REJECTED", "EXPIRED", "INCONCLUSIVE",
] as const;
export type RunState = (typeof RUN_STATES)[number];

/** Legal run transitions. Anything not listed here is a bug. */
export const RUN_TRANSITIONS: Record<RunState, readonly RunState[]> = {
  RECEIVED: ["COLLECTING", "FAILED"],
  COLLECTING: ["ANALYZING", "FAILED"],
  ANALYZING: ["PENDING_APPROVAL", "SUCCEEDED", "INCONCLUSIVE", "FAILED"],
  PENDING_APPROVAL: ["APPROVED", "REJECTED", "EXPIRED"],
  APPROVED: ["EXECUTING", "EXPIRED"],
  EXECUTING: ["SUCCEEDED", "FAILED"],
  SUCCEEDED: [], FAILED: [], REJECTED: [], EXPIRED: [], INCONCLUSIVE: [],
};

export const canTransition = (from: RunState, to: RunState): boolean =>
  RUN_TRANSITIONS[from].includes(to);
