import { z } from "zod";
import type { ActionType } from "./risk";

/**
 * Executable T-SQL is rendered ONLY from these templates. A language model may
 * propose parameter values; it never writes statements that get executed.
 */
const ident = z.string().regex(/^[A-Za-z_][A-Za-z0-9_$#]{0,127}$/, "unsafe identifier");
const q = (name: string): string => `[${name}]`;

export const actionParamSchemas = {
  KILL_SESSION: z.strictObject({
    spid: z.number().int().min(51).max(32767),
    // Session ids are reused: the connector re-checks both before running KILL.
    loginTimeUtc: z.iso.datetime(),
    queryHash: z.string().regex(/^0x[0-9A-Fa-f]{16}$/),
  }),
  CREATE_INDEX: z.strictObject({
    database: ident, schema: ident, table: ident, indexName: ident,
    keyColumns: z.array(ident).min(1).max(16),
    includeColumns: z.array(ident).max(32),
    online: z.boolean(),
  }),
  DROP_INDEX: z.strictObject({ database: ident, schema: ident, table: ident, indexName: ident }),
  UPDATE_STATISTICS: z.strictObject({ database: ident, schema: ident, table: ident }),
  LOG_BACKUP: z.strictObject({ database: ident, backupDeviceName: ident }),
  ACCESS_GRANT: z.strictObject({
    database: ident,
    principal: z.string().regex(/^[A-Za-z0-9_.-]+\\[A-Za-z0-9_.$-]+$/, "expected DOMAIN\\name"),
    schema: ident.refine((s) => !/pii|vault/i.test(s), "sensitive schema is never grantable"),
    permission: z.literal("SELECT"),
    ttlHours: z.number().int().min(1).max(72),
  }),
} as const;

export type TemplatedAction = keyof typeof actionParamSchemas & ActionType;

export interface RenderedScript { script: string; rollback: string }

const PREAMBLE = "SET XACT_ABORT ON;\nSET LOCK_TIMEOUT 5000;\n";

export function renderAction(type: TemplatedAction, raw: unknown): RenderedScript {
  switch (type) {
    case "KILL_SESSION": {
      const p = actionParamSchemas.KILL_SESSION.parse(raw);
      return { script: `KILL ${p.spid};`, rollback: "-- KILL cannot be undone. The killed transaction is rolled back by SQL Server." };
    }
    case "CREATE_INDEX": {
      const p = actionParamSchemas.CREATE_INDEX.parse(raw);
      const target = `${q(p.schema)}.${q(p.table)}`;
      const include = p.includeColumns.length ? ` INCLUDE (${p.includeColumns.map(q).join(", ")})` : "";
      // ONLINE = ON is not available on every edition; the connector reports support.
      const options = [p.online ? "ONLINE = ON" : "ONLINE = OFF", "DATA_COMPRESSION = PAGE", "MAXDOP = 4"];
      return {
        script: `${PREAMBLE}USE ${q(p.database)};\nCREATE NONCLUSTERED INDEX ${q(p.indexName)} ON ${target} (${p.keyColumns.map(q).join(", ")})${include} WITH (${options.join(", ")});`,
        rollback: `${PREAMBLE}USE ${q(p.database)};\nDROP INDEX ${q(p.indexName)} ON ${target};`,
      };
    }
    case "DROP_INDEX": {
      const p = actionParamSchemas.DROP_INDEX.parse(raw);
      return {
        script: `${PREAMBLE}USE ${q(p.database)};\nDROP INDEX ${q(p.indexName)} ON ${q(p.schema)}.${q(p.table)};`,
        rollback: "-- The connector must attach the scripted CREATE INDEX definition before approval.",
      };
    }
    case "UPDATE_STATISTICS": {
      const p = actionParamSchemas.UPDATE_STATISTICS.parse(raw);
      return {
        script: `${PREAMBLE}USE ${q(p.database)};\nUPDATE STATISTICS ${q(p.schema)}.${q(p.table)};`,
        rollback: "-- Statistics updates have no direct rollback.",
      };
    }
    case "LOG_BACKUP": {
      const p = actionParamSchemas.LOG_BACKUP.parse(raw);
      return {
        script: `BACKUP LOG ${q(p.database)} TO ${q(p.backupDeviceName)} WITH CHECKSUM;`,
        rollback: "-- A log backup changes no data. Keep the file as part of the log chain.",
      };
    }
    case "ACCESS_GRANT": {
      const p = actionParamSchemas.ACCESS_GRANT.parse(raw);
      const who = q(p.principal);
      return {
        script: `${PREAMBLE}USE ${q(p.database)};\nIF DATABASE_PRINCIPAL_ID(N'${p.principal}') IS NULL CREATE USER ${who} FOR LOGIN ${who};\nGRANT SELECT ON SCHEMA::${q(p.schema)} TO ${who};`,
        rollback: `${PREAMBLE}USE ${q(p.database)};\nREVOKE SELECT ON SCHEMA::${q(p.schema)} FROM ${who};`,
      };
    }
  }
}
