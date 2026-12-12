import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import {
  GENESIS_HASH, canonicalJson, computeRoi, evaluateApprovals, findPii, isBillable,
  ledgerHash, renderAction, webhookEventSchema, evidenceSchema, analysisSchema, canTransition,
} from "../src";

describe("canonical + ledger", () => {
  it("matches the cross-language test vector", async () => {
    const body = { b: 1, a: ["x", true, null], c: { z: "é", y: -5 } };
    expect(canonicalJson(body)).toBe('{"a":["x",true,null],"b":1,"c":{"y":-5,"z":"é"}}');
    expect(await ledgerHash(GENESIS_HASH, body)).toMatchInlineSnapshot(`"bcc4835cc83b118fb4697cb097ddf76a162c72eb220bd5266ef7ab9ba8e7a2ac"`);
  });
  it("rejects floats", () => expect(() => canonicalJson({ a: 1.5 })).toThrow());
});

describe("approvals", () => {
  const owner = { userId: "o", role: "data_owner", decision: "approve" } as const;
  const senior = { userId: "s", role: "senior_dba", decision: "approve" } as const;
  it("needs two different people for KILL", () => {
    expect(evaluateApprovals("KILL_SESSION", "agent", [senior])).toBe("pending");
    expect(evaluateApprovals("KILL_SESSION", "agent", [senior, owner])).toBe("approved");
  });
  it("ignores self approval", () =>
    expect(evaluateApprovals("LOG_BACKUP", "s", [senior])).toBe("pending"));
  it("rejects on any rejection", () =>
    expect(evaluateApprovals("CREATE_INDEX", "agent", [owner, { ...senior, decision: "reject" }])).toBe("rejected"));
  it("blocks illegal run transitions", () => expect(canTransition("PENDING_APPROVAL", "EXECUTING")).toBe(false));
});

describe("action templates", () => {
  it("refuses injection and sensitive schemas", () => {
    expect(() => renderAction("UPDATE_STATISTICS", { database: "a]; DROP DATABASE x;--", schema: "dbo", table: "t" })).toThrow();
    expect(() => renderAction("ACCESS_GRANT", { database: "d", principal: "CORP\\a", schema: "PII_Vault", permission: "SELECT", ttlHours: 8 })).toThrow();
  });
  it("renders a rollback with every index", () => {
    const r = renderAction("CREATE_INDEX", { database: "Core", schema: "dbo", table: "Txn", indexName: "IX_Txn_Acct", keyColumns: ["AccountId"], includeColumns: ["Amount"], online: true });
    expect(r.script).toContain("ONLINE = ON");
    expect(r.rollback).toContain("DROP INDEX [IX_Txn_Acct]");
  });
});

describe("billing, roi, guard", () => {
  it("bills only verified outcomes", () => {
    expect(isBillable({ agent: "AGT-01", itsmPosted: true, secondsToPost: 100, confirmedByDba: false })).toBe(false);
    expect(isBillable({ agent: "AGT-02", readsReductionPct: 41, latencyReductionPct: 0, changeApproved: true })).toBe(true);
  });
  it("computes the default scenario", () =>
    expect(computeRoi({ instances: 25, incidents: 20, tasks: 60, hourlyRate: 110 })).toMatchInlineSnapshot(`
      {
        "hoursReclaimedAnnual": 2325,
        "netSavingsAnnualUsd": 96510,
        "outcomeAnnualUsd": 159240,
        "reviewAnnualUsd": 41250,
        "traditionalAnnualUsd": 297000,
      }
    `));
  it("can show negative savings", () =>
    expect(computeRoi({ instances: 25, incidents: 20, tasks: 60, hourlyRate: 60 }).netSavingsAnnualUsd).toBeLessThan(0));
  it("catches raw literals", () => {
    expect(findPii("WHERE SSN = '991-00-4412'", { isSql: true })).toEqual(["ssn", "string_literal"]);
    expect(findPii("WHERE SSN = @p1 AND RoutingNo = @p2", { isSql: true })).toEqual([]);
    expect(findPii("card 4111 1111 1111 1111")).toEqual(["card_number"]);
  });
});

describe("fixtures", () => {
  const dir = new URL("../../../fixtures/", import.meta.url);
  it("all five are valid and clean", () => {
    const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
    expect(files.length).toBe(5);
    for (const f of files) {
      const fx = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
      expect(fx.simulated).toBe(true);
      webhookEventSchema.parse(fx.event);
      evidenceSchema.parse(fx.evidence);
      analysisSchema.parse(fx.analysis);
      for (const sql of fx.evidence.scrubbedSql) expect(findPii(sql, { isSql: true })).toEqual([]);
      const a = fx.analysis.proposedAction;
      if (a) renderAction(a.type, a.params);
    }
  });
});
