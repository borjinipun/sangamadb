import type { AgentId } from "./domain";

/** Money is always integer US cents. AGT-05 is included in the base fee. */
export const OUTCOME_PRICE_CENTS: Record<AgentId, number> = {
  "AGT-01": 14500, "AGT-02": 32000, "AGT-03": 4500, "AGT-04": 8500, "AGT-05": 0,
};

export type Evidence =
  | { agent: "AGT-01"; itsmPosted: boolean; secondsToPost: number; confirmedByDba: boolean }
  | { agent: "AGT-02"; readsReductionPct: number; latencyReductionPct: number; changeApproved: boolean }
  | { agent: "AGT-03"; dualApproved: boolean; exitCode: number; revocationScheduled: boolean }
  | { agent: "AGT-04"; kind: "gate_block"; overridden: boolean; confirmedByDba: boolean }
  | { agent: "AGT-04"; kind: "runbook"; approved: boolean; exitCode: number }
  | { agent: "AGT-05" };

/** True only when the outcome is verified. Anything else bills 0. */
export function isBillable(e: Evidence): boolean {
  switch (e.agent) {
    case "AGT-01": return e.itsmPosted && e.secondsToPost <= 180 && e.confirmedByDba;
    case "AGT-02": return e.changeApproved && Math.max(e.readsReductionPct, e.latencyReductionPct) >= 30;
    case "AGT-03": return e.dualApproved && e.exitCode === 0 && e.revocationScheduled;
    case "AGT-04": return e.kind === "gate_block"
      ? !e.overridden && e.confirmedByDba
      : e.approved && e.exitCode === 0;
    case "AGT-05": return false;
  }
}
