import type { Role } from "./domain";

/**
 * Single source of truth for approval rules. Where the source documents disagree,
 * the stricter rule is used (see specs/00-overview.md, "Decisions").
 */
export const ACTION_TYPES = [
  "CLONE_INDEX_BENCHMARK", "LOG_BACKUP", "UPDATE_STATISTICS",
  "CREATE_INDEX", "DROP_INDEX", "KILL_SESSION", "SERVICE_RESTART", "ACCESS_GRANT",
] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

export type RiskTier = 1 | 2 | 3;

export interface ApprovalRule {
  tier: RiskTier;
  /** Each slot must be filled by a different person. Empty = no human gate. */
  slots: readonly (readonly Role[])[];
  maintenanceWindowRequired: boolean;
}

const single = [["dba", "senior_dba"]] as const;
const dual = [["data_owner"], ["senior_dba"]] as const;

export const APPROVAL_RULES: Record<ActionType, ApprovalRule> = {
  CLONE_INDEX_BENCHMARK: { tier: 1, slots: [], maintenanceWindowRequired: false },
  LOG_BACKUP: { tier: 2, slots: single, maintenanceWindowRequired: false },
  UPDATE_STATISTICS: { tier: 2, slots: single, maintenanceWindowRequired: false },
  CREATE_INDEX: { tier: 3, slots: dual, maintenanceWindowRequired: true },
  DROP_INDEX: { tier: 3, slots: dual, maintenanceWindowRequired: true },
  // Incident response cannot wait for a window.
  KILL_SESSION: { tier: 3, slots: dual, maintenanceWindowRequired: false },
  SERVICE_RESTART: { tier: 3, slots: dual, maintenanceWindowRequired: true },
  ACCESS_GRANT: { tier: 3, slots: dual, maintenanceWindowRequired: false },
};

export interface Decision { userId: string; role: Role; decision: "approve" | "reject" }

export type ApprovalStatus = "pending" | "approved" | "rejected";

export function evaluateApprovals(
  type: ActionType, requestedBy: string, decisions: readonly Decision[],
): ApprovalStatus {
  const rule = APPROVAL_RULES[type];
  if (decisions.some((d) => d.decision === "reject")) return "rejected";
  const approvals = decisions.filter((d) => d.userId !== requestedBy);
  // Backtracking match: every slot needs its own distinct person.
  const fill = (slot: number, used: Set<string>): boolean => {
    const roles = rule.slots[slot];
    if (!roles) return true;
    return approvals.some(
      (d) => !used.has(d.userId) && roles.includes(d.role) &&
        fill(slot + 1, new Set(used).add(d.userId)),
    );
  };
  return fill(0, new Set()) ? "approved" : "pending";
}
