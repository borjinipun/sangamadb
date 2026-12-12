import { z } from "zod";
import { AGENT_IDS } from "./domain";

export const leadSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(200),
  company: z.string().trim().min(1).max(150),
  instanceCount: z.number().int().min(1).max(10000),
  message: z.string().max(2000).optional(),
  consent: z.literal(true),
  turnstileToken: z.string().min(1),
});

export const webhookEventSchema = z.strictObject({
  source: z.enum(["dynatrace", "splunk", "solarwinds", "datadog", "servicenow", "jira", "ci", "manual"]),
  externalId: z.string().min(1).max(200),
  type: z.enum(["high_cpu", "blocking", "deadlock", "tempdb", "job_failed", "plan_regression",
    "access_request", "log_full", "disk_full", "service_stopped", "migration_review"]),
  instance: z.string().min(1).max(128),
  occurredAt: z.iso.datetime(),
});

/** What the connector sends to the cloud. No free-form result sets. */
export const evidenceSchema = z.strictObject({
  jobId: z.string().min(1),
  tool: z.string().regex(/^[a-z_]+\.[a-z_]+$/),
  scrubbedSql: z.array(z.string().max(20000)).max(50),
  metrics: z.record(z.string().max(100), z.union([z.number(), z.boolean(), z.string().max(200)])),
  literalsRemoved: z.number().int().min(0),
  scrubberVersion: z.string().max(40),
});

export const analysisSchema = z.strictObject({
  agentId: z.enum(AGENT_IDS),
  conclusive: z.boolean(),
  rootCause: z.string().max(4000),
  evidenceRefs: z.array(z.string()).max(30),
  proposedAction: z.strictObject({ type: z.string(), params: z.record(z.string(), z.unknown()) }).nullable(),
});
export type Analysis = z.infer<typeof analysisSchema>;
